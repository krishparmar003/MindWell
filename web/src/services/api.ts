import axios from 'axios'

// Dev:  Vite proxy forwards /api -> http://localhost:8888 (see vite.config.ts)
// Prod: set VITE_API_URL=https://your-backend-url  (NO trailing slash, NO /api/v1)
//       NOTE: Vite bakes env vars at BUILD time, so redeploy after changing it.
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '')
const baseURL = API_URL ? `${API_URL}/api/v1` : '/api/v1'

if (import.meta.env.PROD && !API_URL) {
  console.error('[MindCare] VITE_API_URL is not set - API calls will hit the frontend domain and fail.')
}

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // free-tier backends can take ~50s to wake up
})

// Attach token from persisted auth store
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('mindcare-auth')
    if (raw) {
      const parsed = JSON.parse(raw)
      const token = parsed?.state?.user?.access_token
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
  } catch {}
  return config
})

export default api
