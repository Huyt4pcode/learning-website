// Entrypoint cho Vercel Function (service "toan11-api" trong vercel.json).
// File này có sẵn trong repo để Vercel tìm thấy entrypoint trước khi build;
// code thật là bản đã biên dịch bởi buildCommand (tsc → dist/), giống hệt bản chạy local/Render.
import 'express';
export { default } from './dist/index.js';
