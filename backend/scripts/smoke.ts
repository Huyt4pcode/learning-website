/**
 * Smoke test end-to-end cho API đang chạy (mặc định http://localhost:4000).
 *   npm run smoke            # hoặc: SMOKE_BASE_URL=https://api.example.com npm run smoke
 */
const BASE = process.env.SMOKE_BASE_URL ?? `http://localhost:${process.env.PORT ?? 4000}`;
const ORIGIN = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0]!.trim();

let failed = 0;
const check = (name: string, cond: boolean, extra?: unknown) => {
  console.log(`${cond ? '✓' : '✗'} ${name}`);
  if (!cond) {
    failed++;
    if (extra !== undefined) console.log('   ', JSON.stringify(extra).slice(0, 400));
  }
};

async function call(method: string, path: string, opts: { token?: string; body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      Origin: ORIGIN,
      ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      ...(opts.cookie ? { Cookie: opts.cookie } : {}),
      ...opts.headers,
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  const setCookie = res.headers.get('set-cookie') ?? '';
  return { status: res.status, json, setCookie, headers: res.headers };
}
const cookieOf = (setCookie: string) => setCookie.split(';')[0] ?? '';

const health = await call('GET', '/health');
check('GET /health → 200 + db up', health.status === 200 && health.json.db === 'up', health.json);
check('CORS cho origin whitelist', health.headers.get('access-control-allow-origin') === ORIGIN);
const evil = await fetch(BASE + '/health', { headers: { Origin: 'https://evil.example' } });
check('CORS chặn origin lạ', evil.headers.get('access-control-allow-origin') === null);

const chapters = await call('GET', '/api/chapters');
check('Danh sách 9 chương', chapters.json?.chapters?.length === 9);

const email = `smoke+${Date.now()}@example.com`;
const reg = await call('POST', '/api/auth/register', { body: { email, password: 'matkhau123', displayName: 'Smoke' } });
check('Đăng ký → 201', reg.status === 201, reg.json);
check('Cookie refresh HttpOnly', /HttpOnly/i.test(reg.setCookie) && /Path=\/api\/auth/i.test(reg.setCookie), reg.setCookie);
const dup = await call('POST', '/api/auth/register', { body: { email, password: 'matkhau123', displayName: 'Smoke' } });
check('Đăng ký trùng email → 409', dup.status === 409);

const login = await call('POST', '/api/auth/login', { body: { email: email.toUpperCase(), password: 'matkhau123' } });
check('Đăng nhập (email không phân biệt hoa thường)', login.status === 200 && !!login.json.accessToken);
const bad = await call('POST', '/api/auth/login', { body: { email, password: 'sai-mat-khau' } });
check('Sai mật khẩu → 401', bad.status === 401);
const token: string = login.json.accessToken;
let cookie = cookieOf(login.setCookie);

check('/me không token → 401', (await call('GET', '/api/auth/me')).status === 401);
check('/me có token → 200', (await call('GET', '/api/auth/me', { token })).status === 200);

const noCsrf = await call('POST', '/api/auth/refresh', { cookie });
check('Refresh thiếu X-Requested-With → 403', noCsrf.status === 403);
const ref = await call('POST', '/api/auth/refresh', { cookie, headers: { 'X-Requested-With': 'fetch' } });
check('Refresh → token mới', ref.status === 200 && !!ref.json.accessToken, ref.json);
const oldCookie = cookie;
cookie = cookieOf(ref.setCookie);
check('Refresh token được xoay vòng', cookie !== oldCookie && cookie.length > 10);

// Luyện tập
const p = await call('POST', '/api/attempts', { token, body: { mode: 'practice', chapterSlug: 'day-so-cap-so' } });
check('Tạo lượt luyện tập', p.status === 201 && p.json.attempt.questions.length >= 9, p.json);
const pq = p.json.attempt.questions as Array<{ id: number; type: string; result: unknown }>;
check('Chưa lộ đáp án trước khi trả lời', pq.every((q) => q.result === null));
const mcq = pq.find((q) => q.type === 'multiple_choice')!;
const ans = await call('PUT', `/api/attempts/${p.json.attempt.id}/answers/${mcq.id}`, { token, body: { response: { index: 0 } } });
check('Trả lời luyện tập → có lời giải', ans.status === 200 && Array.isArray(ans.json.question.result?.solutionSteps), ans.json);
const again = await call('PUT', `/api/attempts/${p.json.attempt.id}/answers/${mcq.id}`, { token, body: { response: { index: 1 } } });
check('Không cho đổi đáp án sau khi xem lời giải → 409', again.status === 409);
const wrongShape = await call('PUT', `/api/attempts/${p.json.attempt.id}/answers/${mcq.id}`, { token, body: { response: { text: 'x' } } });
check('Sai định dạng câu trả lời → 400/409', wrongShape.status === 400 || wrongShape.status === 409);
const pSub = await call('POST', `/api/attempts/${p.json.attempt.id}/submit`, { token, body: {} });
check('Nộp luyện tập → có điểm', pSub.status === 200 && typeof pSub.json.attempt.score === 'number', pSub.json);

// Thi thử
const e = await call('POST', '/api/attempts', { token, body: { mode: 'exam', questionCount: 6, durationMin: 10 } });
check('Tạo bài thi thử có deadline', e.status === 201 && !!e.json.attempt.deadline, e.json);
const eq0 = e.json.attempt.questions[0];
const draft = await call('PUT', `/api/attempts/${e.json.attempt.id}/answers/${eq0.id}`, {
  token,
  body: { response: eq0.type === 'multiple_choice' ? { index: 0 } : eq0.type === 'true_false' ? { values: [true, true, true, true] } : { text: '1' } },
});
check('Lưu nháp bài thi không lộ đáp án', draft.status === 200 && draft.json.question.result === null, draft.json);
const resumed = await call('GET', `/api/attempts/${e.json.attempt.id}`, { token });
check('Thiết bị khác tiếp tục được (thấy câu đã lưu)', resumed.json.attempt.questions[0].response !== null);
const eSub = await call('POST', `/api/attempts/${e.json.attempt.id}/submit`, { token, body: {} });
check('Nộp bài thi → điểm thang 10', eSub.status === 200 && eSub.json.attempt.score >= 0 && eSub.json.attempt.score <= 10, eSub.json);
check('Sau khi nộp lộ đáp án + lời giải', eSub.json.attempt.questions.every((q: { result: unknown }) => q.result !== null));

const examList = await call('GET', '/api/exams');
check('Danh sách đề có sẵn', examList.status === 200 && examList.json.exams.length >= 7, examList.json);
const ex = await call('POST', '/api/attempts', { token, body: { mode: 'exam', examSlug: 'cuoi-hk1' } });
const exTypes: string[] = ex.json?.attempt?.questions?.map((q: { type: string }) => q.type) ?? [];
const order = { multiple_choice: 0, true_false: 1, short_answer: 2 } as Record<string, number>;
check(
  'Đề có sẵn: 12 TN + 4 Đ/S + 6 TLN, 90 phút, đúng thứ tự phần',
  ex.status === 201 && ex.json.attempt.exam?.slug === 'cuoi-hk1' && ex.json.attempt.durationSec === 5400 &&
    exTypes.filter((t) => t === 'multiple_choice').length === 12 && exTypes.filter((t) => t === 'true_false').length === 4 &&
    exTypes.filter((t) => t === 'short_answer').length === 6 && exTypes.every((t, k) => k === 0 || order[exTypes[k - 1]!]! <= order[t]!),
  ex.json,
);
check('Đề không tồn tại → 404', (await call('POST', '/api/attempts', { token, body: { mode: 'exam', examSlug: 'khong-co' } })).status === 404);

// Quyền sở hữu: người dùng B không xem được bài của A
const regB = await call('POST', '/api/auth/register', { body: { email: `b+${email}`, password: 'matkhau123', displayName: 'B' } });
const tokenB: string = regB.json.accessToken;
check('User B đọc bài của A → 404', (await call('GET', `/api/attempts/${e.json.attempt.id}`, { token: tokenB })).status === 404);
check('User B ghi đáp án vào bài của A → 404', (await call('PUT', `/api/attempts/${p.json.attempt.id}/answers/${mcq.id}`, { token: tokenB, body: { response: { index: 0 } } })).status === 404);
check('Lịch sử của B trống', (await call('GET', '/api/attempts', { token: tokenB })).json.attempts.length === 0);

const prog = await call('GET', '/api/progress/summary', { token });
check('Tiến độ: 2 lượt đã nộp + điểm TB', prog.json.submittedAttempts === 2 && prog.json.averageScore !== null, prog.json);

const out = await call('POST', '/api/auth/logout', { cookie, headers: { 'X-Requested-With': 'fetch' } });
check('Đăng xuất → 204', out.status === 204);
const after = await call('POST', '/api/auth/refresh', { cookie, headers: { 'X-Requested-With': 'fetch' } });
check('Refresh sau đăng xuất → 401', after.status === 401);

console.log(failed ? `\n${failed} kiểm tra thất bại` : '\nTất cả kiểm tra đều đạt');
process.exit(failed ? 1 : 0);
