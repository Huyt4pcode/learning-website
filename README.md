# Toán 11 – Web ôn thi (GDPT 2018)

Luyện tập theo chương (chấm ngay + lời giải từng bước), thi thử có đồng hồ đếm ngược, lưu lịch sử và đồng bộ tiến độ giữa các thiết bị.
3 dạng câu hỏi theo cấu trúc đề mới: **trắc nghiệm 4 đáp án**, **Đúng/Sai 4 ý**, **trả lời ngắn**.

```
.
├── vercel.json              Vercel Services: toan11-api (/api) + frontend (SPA)
├── render.yaml              (tuỳ chọn) Render Blueprint cho backend
├── backend/                 REST API – Node.js + Express 5 + TypeScript
│   ├── openapi.yaml         Đặc tả OpenAPI 3.1 (phục vụ tại GET /openapi.yaml)
│   ├── drizzle/             SQL migration (sinh bởi drizzle-kit, commit vào git)
│   ├── scripts/smoke.ts     Smoke test end-to-end cho API đang chạy
│   └── src/
│       ├── config.ts        Đọc & kiểm tra biến môi trường (zod)
│       ├── app.ts           Express app: helmet, CORS whitelist, /health, routes
│       ├── db/              schema.ts (Drizzle ORM), client.ts, migrate.ts, seed.ts, seed-data.ts (chương + đề thi), seed-bank-hk1/hk2.ts (ngân hàng câu hỏi)
│       ├── lib/             tokens (JWT + refresh rotation), password (Argon2id), grading, attempts
│       ├── middleware/      requireAuth, CSRF header, error handler
│       └── routes/          auth, chapters, attempts, progress
└── frontend/                Vite + React 19 + TypeScript (SPA, mobile-first)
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
npm run db:seed                 # 9 chương, 110 câu hỏi, 7 đề thi có sẵn (chạy lại an toàn)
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

Chương 1–2 nằm trong `backend/src/db/seed-data.ts`, chương 3–9 trong `seed-bank-hk1.ts` / `seed-bank-hk2.ts` (helper `mc`, `tf`, `sa`, `freqTable` ở `seed-helpers.ts`). Đề thi có sẵn khai báo ở mảng `EXAMS` (phạm vi chương + số câu từng phần + thời gian); câu hỏi được rút ngẫu nhiên mỗi lần làm. LaTeX đặt trong `$...$` (inline) hoặc `$$...$$` (khối); công thức dài tự cuộn ngang trên màn hình nhỏ. Seed chỉ **thêm** câu có nội dung chưa tồn tại (không sửa/xoá câu cũ vì lịch sử làm bài tham chiếu tới chúng). Trên Vercel, seed chạy tự động sau migrate ở mỗi lần build, nên chỉ cần push là dữ liệu mới lên database. Kiểm tra nhanh trước khi push: `npm --prefix backend run build` rồi chạy smoke test.

## Deploy

### Cách khuyến nghị: Vercel Services (một project, một domain)

`vercel.json` ở thư mục gốc khai báo 2 service trong **cùng một project Vercel**:

| Service | Thư mục | Public tại | Ghi chú |
|---|---|---|---|
| `toan11-api` | `backend/` | `/api/*`, `/health` | Express chạy như Vercel Function, entrypoint `dist/index.js` (`export default app`); build chạy `tsc` rồi **migrate** DB |
| `frontend` | `frontend/` | mọi đường dẫn còn lại | Vite SPA; fallback `/index.html` cho deep link, cache `/assets/*` 1 năm, security headers |

Không có service binding: trình duyệt gọi `/api` cùng origin, server không gọi server. Vì cùng domain nên **không cần CORS hay proxy**, cookie refresh là first-party (`SameSite=Lax`).

1. Tạo PostgreSQL trên **Neon**, lấy connection string loại **pooled** (`-pooler`). Lần đầu chạy seed từ máy: `$env:DATABASE_URL="..."; npm --prefix backend run db:seed`.
2. Vercel → **Add New → Project** → import repo → **Root Directory để trống (thư mục gốc)** để Vercel đọc `vercel.json` có `services`.
3. **Environment Variables** (dùng chung cho cả 2 service, chọn Production + Preview):

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | connection string Neon (pooled) |
   | `JWT_ACCESS_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự |
   | `TRUST_PROXY` | `1` |
   | `COOKIE_SAMESITE` | `lax` |
   | `COOKIE_SECURE` | `true` |

   Không đặt `VITE_API_BASE_URL` (để trống = gọi `/api` cùng origin). `installCommand` của mỗi service dùng `npm ci --include=dev` nên `NODE_ENV=production` không làm mất `typescript`/`vite`.
4. **Deploy** → kiểm tra `https://<domain>/health`, mở `https://<domain>/progress` (phải ra app), đăng nhập rồi tải lại trang (vẫn đăng nhập).

Lưu ý:
- Services đang ở giai đoạn **Beta** của Vercel.
- Bản **Preview** dùng chung `DATABASE_URL` thì cũng chạy migrate trên DB đó; muốn tách, tạo branch Neon riêng và đặt `DATABASE_URL` khác cho môi trường Preview.
- Rate-limit đăng nhập lưu trong bộ nhớ của từng instance; khi cần chặt hơn hãy chuyển sang store dùng chung (Redis/Upstash).

### Cách khác: backend chạy server riêng (Render / Railway / VPS)

Repo có sẵn `render.yaml` (Render → **New → Blueprint**). Khi đó:
- Build `npm ci --include=dev && npm run build`, start `node dist/db/migrate.js && node dist/index.js`, health check `/health`.
- Biến môi trường như bảng trên, thêm `CORS_ORIGINS` = domain frontend (không có `/` cuối).
- Frontend deploy riêng: bỏ service `toan11-api` khỏi `vercel.json` và thêm rewrite proxy `{ "source": "/api/:path*", "destination": "https://<api>.onrender.com/api/:path*" }` vào service `frontend` (trước rule SPA) để cookie vẫn first-party. Nếu không proxy mà gọi thẳng khác domain thì phải đặt `VITE_API_BASE_URL` và `COOKIE_SAMESITE=none` — Safari/trình duyệt chặn cookie bên thứ ba có thể làm mất phiên khi tải lại trang.
- Production server **từ chối khởi động** nếu thiếu `DATABASE_URL` hoặc secret yếu (không bao giờ rơi về PGlite).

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
