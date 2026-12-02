import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Read the single .env from the repo root. Only variables starting with VITE_ are exposed
  // to the browser, so GROQ_API_KEY / SECRET_KEY / DATABASE_URL never leak into the frontend.
  envDir: '..',
  server: {
    port: 5555,
    proxy: {
      '/api': {
        target: 'http://localhost:8888',
        changeOrigin: true,
      },
    },
  },
})
