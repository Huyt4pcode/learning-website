# Toán 11 – Web ôn thi (GDPT 2018)

Luyện tập theo chương (chấm ngay + lời giải từng bước), thi thử có đồng hồ đếm ngược, lưu lịch sử và đồng bộ tiến độ giữa các thiết bị.
3 dạng câu hỏi theo cấu trúc đề mới: **trắc nghiệm 4 đáp án**, **Đúng/Sai 4 ý**, **trả lời ngắn**.

```
.
├── backend/                 REST API – Node.js + Express 5 + TypeScript
│   ├── openapi.yaml         Đặc tả OpenAPI 3.1 (phục vụ tại GET /openapi.yaml)
│   ├── drizzle/             SQL migration (sinh bởi drizzle-kit, commit vào git)
│   ├── scripts/smoke.ts     Smoke test end-to-end cho API đang chạy
│   └── src/
│       ├── config.ts        Đọc & kiểm tra biến môi trường (zod)
│       ├── app.ts           Express app: helmet, CORS whitelist, /health, routes
│       ├── db/              schema.ts (Drizzle ORM), client.ts, migrate.ts, seed.ts, seed-data.ts
│       ├── lib/             tokens (JWT + refresh rotation), password (Argon2id), grading, attempts
│       ├── middleware/      requireAuth, CSRF header, error handler
│       └── routes/          auth, chapters, attempts, progress
└── frontend/                Vite + React 19 + TypeScript (SPA, mobile-first)
    ├── vercel.json          SPA rewrite, cache /assets, security headers
    └── src/
        ├── api/             client.ts (fetch + auto refresh), types.ts
        ├── auth/            AuthContext, RequireAuth
        ├── components/      MathText (KaTeX), QuestionCard, Countdown, Layout…
        └── pages/           Home, Login/Register, Practice/Exam start, Attempt (runner + kết quả), Progress
```

## Kiến trúc tóm tắt

| Thành phần | Lựa chọn | Ghi chú |
|---|---|---|
| DB | PostgreSQL qua **Drizzle ORM** | Local: **PGlite** (Postgres chạy trong tiến trình, lưu ở `backend/.data/`) – không cần cài Docker/Postgres. Production: `DATABASE_URL` tới Postgres managed (Neon, Supabase, RDS…). Cùng một file migration cho cả hai. |
| Bảng | `users`, `chapters`, `questions`, `attempts`, `attempt_answers`, `refresh_tokens` | FK + cascade, unique `(attempt_id, question_id)`, unique `lower(email)` |
| Mật khẩu | Argon2id (`@node-rs/argon2`, m=19 MiB, t=2) | So sánh hash giả khi email không tồn tại để tránh dò email |
| Phiên | Access token JWT 15 phút (giữ **trong bộ nhớ**) + refresh token opaque 30 ngày trong cookie **HttpOnly**, chỉ gửi tới `/api/auth` | Refresh token lưu dạng SHA-256, **xoay vòng** mỗi lần dùng; dùng lại token cũ ⇒ thu hồi cả phiên. Nhiều tab được tuần tự hoá bằng Web Locks. |
| CSRF | `/auth/refresh` & `/auth/logout` bắt buộc header `X-Requested-With: fetch` | Header tuỳ biến buộc preflight CORS ⇒ origin ngoài whitelist bị chặn |
| Quyền sở hữu | Mọi truy vấn `attempts`/`attempt_answers`/`progress` lọc theo `user_id` từ token | Truy cập tài nguyên của người khác trả `404` |
| Chấm điểm | Trắc nghiệm 0,25đ · Đúng/Sai 0,1/0,25/0,5/1đ theo số ý đúng · Trả lời ngắn 0,5đ → quy về thang 10 | Trả lời ngắn chấp nhận `0,25`, `0.25`, `1/4` |
| Đồng bộ đa thiết bị | Đề (thứ tự câu) và đáp án nháp lưu trên server; đồng hồ tính theo **deadline của server** | Mở bài thi ở máy khác sẽ tiếp tục đúng chỗ, đúng thời gian còn lại; bài quá hạn tự chốt khi được mở lại |

## Chạy local

Yêu cầu: **Node.js ≥ 20** (đã kiểm tra trên Node 26). Không cần cài PostgreSQL.

```bash
# 1. Backend
cd backend
cp .env.example .env            # Windows PowerShell: Copy-Item .env.example .env
#    → sửa JWT_ACCESS_SECRET thành chuỗi ngẫu nhiên:
#      node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
npm install
npm run db:migrate              # tạo bảng (PGlite ở ./.data/pglite, hoặc DATABASE_URL nếu có)
npm run db:seed                 # 9 chương HK1+HK2, 18 câu mẫu cho chương 1 & 2 (chạy lại an toàn)
npm run dev                     # http://localhost:4000  (GET /health để kiểm tra)
#   Với PGlite, `npm run dev` tự migrate + seed khi khởi động.
#   Chỉ MỘT tiến trình được mở thư mục PGlite (có file khoá `.data/pglite.lock`):
#   dừng `npm run dev` trước khi chạy `db:migrate`/`db:seed` riêng.

# 2. Frontend (terminal khác)
cd frontend
cp .env.example .env            # VITE_API_BASE_URL=http://localhost:4000
npm install
npm run dev                     # http://localhost:5173
npm run build                   # tsc -b && vite build → dist/
npm run preview                 # phục vụ bản build tại http://localhost:4173
```

Hoặc từ thư mục gốc: `npm run setup`, rồi `npm run dev:api` và `npm run dev:web` ở hai terminal.

**Kiểm tra nhanh**

```bash
curl http://localhost:4000/health          # {"status":"ok","db":"up","driver":"pglite",...}
cd backend && npm run smoke                # 31 kiểm tra: auth, refresh rotation, CSRF, CORS, chấm điểm, quyền sở hữu...
```

Rồi mở http://localhost:5173 → Đăng ký → chọn chương *Hàm số lượng giác* → Luyện tập; vào *Thi thử* → làm vài câu → mở cùng URL `/attempts/<id>` ở trình duyệt khác (đăng nhập cùng tài khoản) để thấy bài được đồng bộ.

**Thử trên điện thoại cùng mạng LAN**: trong `frontend/.env` để `VITE_API_BASE_URL=` (trống) và `DEV_PROXY_TARGET=http://localhost:4000`, chạy `npm run dev -- --host`, mở `http://<IP-máy>:5173` trên điện thoại (API được proxy cùng origin nên cookie hoạt động).

**Dùng PostgreSQL thật ở local** (tuỳ chọn): đặt `DATABASE_URL=postgresql://...` trong `backend/.env` rồi chạy lại `db:migrate` + `db:seed`.

**Thay đổi schema**: sửa `backend/src/db/schema.ts` → `npm run db:generate` → commit file mới trong `backend/drizzle/` → `npm run db:migrate`.

## Thêm câu hỏi

Sửa `backend/src/db/seed-data.ts` (helper `mc`, `tf`, `sa`). LaTeX đặt trong `$...$` (inline) hoặc `$$...$$` (khối); công thức dài tự cuộn ngang trên màn hình nhỏ. Seed chỉ chèn câu hỏi cho chương **chưa có câu nào**.

## Deploy

### Backend (Render / Railway / Fly.io / VPS…)

**Render (nhanh nhất):** repo có sẵn `render.yaml` → Render Dashboard → **New → Blueprint** → chọn repo → dán `DATABASE_URL` (Neon) và `CORS_ORIGINS` (domain Vercel) khi được hỏi. `JWT_ACCESS_SECRET` được Render tự sinh. Các bước thủ công bên dưới dành cho host khác.

1. Tạo PostgreSQL managed (Neon, Supabase, Railway Postgres…), lấy `DATABASE_URL` (có `sslmode=require`).
2. Build: `npm ci && npm run build` · Release/pre-deploy: `npm run db:migrate` (và `npm run db:seed` lần đầu) · Start: `npm start`.
3. Biến môi trường: `NODE_ENV=production`, `DATABASE_URL`, `JWT_ACCESS_SECRET` (≥ 32 ký tự), `TRUST_PROXY=1`, `CORS_ORIGINS`, `CORS_ORIGIN_REGEX` (nếu cần Preview), `COOKIE_SAMESITE`, `COOKIE_SECURE=true`.
   Ở production server **từ chối khởi động** nếu thiếu `DATABASE_URL` hoặc secret yếu (không bao giờ rơi về PGlite/SQLite).
4. Health check path: `/health`.

### Frontend (Vercel)

- **Root Directory**: `frontend` · Framework: Vite (đã khai báo trong `vercel.json`) · Output: `dist`.
- `vercel.json`: rewrite mọi route (trừ `/api/` và `/assets/`) về `/index.html` để deep link như `/attempts/<id>` hoạt động; `/assets/*` cache 1 năm `immutable` (tên file có hash); `index.html` `no-cache`; header `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS.

### Cookie cross-domain: chọn một trong hai cách

| | **A. Cùng site (khuyến nghị)** | **B. Khác site** |
|---|---|---|
| Thiết lập | Custom domain: `app.example.com` (Vercel) + `api.example.com` (backend) — **hoặc** proxy `/api` qua Vercel (xem dưới) | `xxx.vercel.app` gọi `xxx.onrender.com` |
| Backend env | `COOKIE_SAMESITE=lax`, `COOKIE_SECURE=true` | `COOKIE_SAMESITE=none` (tự ép `Secure`) |
| Ưu điểm | Cookie là first-party, không bị chặn; CSRF thấp | Không cần domain riêng |
| Nhược điểm | Cần domain hoặc thêm rewrite proxy | Cookie bên thứ ba: Safari (ITP), Firefox ETP và chế độ chặn cookie bên thứ ba của Chrome có thể **chặn** → mất phiên khi tải lại trang (phải đăng nhập lại). Access token trong bộ nhớ vẫn hoạt động trong phiên đang mở. |

Proxy `/api` qua Vercel (cách A không cần custom domain): thêm rule **đứng trước** rule SPA trong `frontend/vercel.json`, và để `VITE_API_BASE_URL` trống:

```json
{ "source": "/api/:path*", "destination": "https://your-api.onrender.com/api/:path*" }
```

### Checklist Vercel – Preview & Production

- [ ] Project → Settings → General → Root Directory = `frontend`.
- [ ] Environment Variables → `VITE_API_BASE_URL` cho **Production** (URL API prod) và **Preview** (URL API staging hoặc prod). Biến `VITE_*` được nhúng **lúc build** ⇒ đổi giá trị phải redeploy.
- [ ] Backend `CORS_ORIGINS` chứa domain Production chính xác (vd `https://toan11.vercel.app`, không có `/` cuối).
- [ ] Preview có URL động ⇒ đặt `CORS_ORIGIN_REGEX` khớp chặt team/project của bạn, ví dụ `^https://toan11-[a-z0-9-]+-myteam\.vercel\.app$` (đừng dùng `.*\.vercel\.app` – mọi người đều có thể tạo domain đó).
- [ ] Chọn cách cookie A hoặc B ở trên và đặt `COOKIE_SAMESITE` tương ứng; nếu dùng proxy thì `VITE_API_BASE_URL` để trống.
- [ ] Mở thử deep link `https://<domain>/progress` (phải ra app, không 404) và `GET <api>/health`.
- [ ] Đăng nhập → tải lại trang → vẫn đăng nhập (xác nhận cookie refresh hoạt động trên Safari iOS nữa).
- [ ] Không commit `.env`; secret chỉ đặt trong dashboard.
- [ ] (Tuỳ chọn) Thêm `Content-Security-Policy` khi đã biết chắc domain API: `default-src 'self'; connect-src 'self' https://api.example.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:`.

## API

Xem `backend/openapi.yaml`. Endpoint chính:

| Method | Path | Auth |
|---|---|---|
| GET | `/health`, `/api/health` | – |
| POST | `/api/auth/register`, `/api/auth/login` | – (rate-limit) |
| POST | `/api/auth/refresh`, `/api/auth/logout` | cookie + `X-Requested-With` |
| GET | `/api/auth/me` | Bearer |
| GET | `/api/chapters`, `/api/chapters/:slug` | – |
| GET/POST | `/api/attempts` | Bearer |
| GET | `/api/attempts/:id` | Bearer (chủ sở hữu) |
| PUT | `/api/attempts/:id/answers/:questionId` | Bearer (chủ sở hữu) |
| POST | `/api/attempts/:id/submit` | Bearer (chủ sở hữu) |
| GET | `/api/progress/summary` | Bearer |

## Hướng phát triển tiếp

- Bổ sung câu hỏi cho 7 chương còn lại; trang quản trị nhập câu hỏi.
- Test tự động (Vitest cho grading, Playwright cho luồng UI) + CI.
- Quên mật khẩu / xác minh email; dọn bảng `refresh_tokens` hết hạn định kỳ.
