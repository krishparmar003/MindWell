import axios from 'axios'

// Dev:  Vite proxy forwards /api -> http://localhost:8888 (see vite.config.ts)
// Prod: set VITE_API_URL=https://your-backend-url  (NO trailing slash, NO /api/v1)
//       NOTE: Vite bakes env vars at BUILD time, so redeploy after changing it.
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '')
const baseURL = API_URL ? `${API_URL}/api/v1` : '/api/v1'

if (import.meta.env.PROD && !API_URL) {
  console.error('[MindWell] VITE_API_URL is not set - API calls will hit the frontend domain and fail.')
}

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // free-tier backends can take ~50s to wake up
})

// Attach token from persisted auth store
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('mindwell-auth')
    if (raw) {
      const parsed = JSON.parse(raw)
      const token = parsed?.state?.user?.access_token
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
  } catch {}
  return config
})

// If the server says our token is missing/expired/invalid, clear the saved login and go to /login.
// (Login/register themselves return 401 for a wrong password - those must show their own error instead.)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status
    const url: string = error?.config?.url ?? ''
    const isAuthCall = url.startsWith('/auth/')
    if (status === 401 && !isAuthCall) {
      try { localStorage.removeItem('mindwell-auth') } catch {}
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    return Promise.reject(error)
  }
)

export default api
