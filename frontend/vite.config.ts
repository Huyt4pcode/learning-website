import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Tuỳ chọn: để VITE_API_BASE_URL trống và đặt DEV_PROXY_TARGET để gọi API cùng origin qua proxy
  // (tiện khi mở web từ điện thoại trong mạng LAN: `npm run dev -- --host`).
  const proxyTarget = env.DEV_PROXY_TARGET;
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: proxyTarget ? { '/api': { target: proxyTarget, changeOrigin: true } } : undefined,
    },
    preview: { port: 4173 },
    build: { sourcemap: false, chunkSizeWarningLimit: 600 },
  };
});
