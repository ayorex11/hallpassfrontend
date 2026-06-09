import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {},
})

let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

api.interceptors.request.use((config) => {
  config.headers = config.headers || {}

  // Let the browser set the correct Content-Type boundary for multipart uploads.
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  } else if (config.data && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json'
  }

  const authStore = useAuthStore()
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`
  }
  return config
})

/** Backend wraps successes as { data, message } — unwrap so callers use response.data directly. */
function unwrapEnvelope(body) {
  if (
    body &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    Object.prototype.hasOwnProperty.call(body, 'data') &&
    Object.prototype.hasOwnProperty.call(body, 'message')
  ) {
    return { payload: body.data, message: body.message }
  }
  return { payload: body, message: null }
}

api.interceptors.response.use(
  (response) => {
    const { payload, message } = unwrapEnvelope(response.data)
    response.data = payload
    if (message) response.apiMessage = message
    return response
  },
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    const authStore = useAuthStore()
    if (!authStore.refreshToken) {
      authStore.logout()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const newToken = await authStore.refreshAccessToken()
      processQueue(null, newToken)
      originalRequest.headers.Authorization = `Bearer ${newToken}`
      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      authStore.logout()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export const authAPI = {
  registerStudent: (data) => api.post('/auth/register/student/', data),
  login: (data) => api.post('/auth/login/', data),
  refresh: (refresh) => api.post('/auth/token/refresh/', { refresh }),
  me: () => api.get('/auth/me/'),
  updateProfile: (data) => api.patch('/auth/me/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  logout: (refresh) => api.post('/auth/logout/', refresh ? { refresh } : {}),
}

export const adminAPI = {
  createHostel: (data) => api.post('/hostels/', data),
  createFloor: (hostelId, data) => api.post(`/hostels/${hostelId}/floors/`, data),
  createRoom: (floorId, data) => api.post(`/floors/${floorId}/rooms/`, data),
  createBeds: (roomId, data) => api.post(`/rooms/${roomId}/beds/`, data),
  createPorter: (data) => api.post('/auth/register/porter/', data),
  triggerSemesterReset: (data) => api.post('/admin/semester/reset/', data),
  listSemesterResets: () => api.get('/admin/semester/resets/'),
  listArchive: (params) => api.get('/admin/bookings/archive/', { params }),
  triggerSemesterReset: (data) => api.post('/admin/semester/reset/', data),
  listPorters: () => api.get('/auth/porters/'),
  assignPorterHostel: (porterId, data) => api.patch(`/auth/porter/${porterId}/assign-hostel/`, data),
}

export const hostelAPI = {
  list: () => api.get('/hostels/'),
  detail: (id) => api.get(`/hostels/${id}/`),
  floors: (hostelId) => api.get(`/hostels/${hostelId}/floors/`),
  rooms: (hostelId, floorId) => api.get(`/hostels/${hostelId}/floors/${floorId}/rooms/`),
  roomDetail: (roomId) => api.get(`/rooms/${roomId}/`),
  roomBeds: (roomId) => api.get(`/rooms/${roomId}/beds/`),
}

export const bookingAPI = {
  soloInitiate: (data) => api.post('/bookings/solo/initiate/', data),
  groupCreateHold: (data) => api.post('/bookings/group/create-hold/', data),
  groupJoinHold: (data) => api.post('/bookings/group/join-hold/', data),
  groupInitiatePayment: (data) => api.post('/bookings/group/initiate-payment/', data),
  holdStatus: (holdCode) => api.get(`/bookings/hold-status/${holdCode}/`),
  myBookings: () => api.get('/bookings/my-bookings/'),
  bookingDetail: (ref) => api.get(`/bookings/my-bookings/${ref}/`),
  bookingHistory: () => api.get('/bookings/my-history/'),
}

export const porterAPI = {
  verifyReference: (ref) => api.get(`/porter/verify/${ref}/`),
  verifyScan: (data) => api.post('/porter/verify/scan/', data),
  hostelBookings: (params) => api.get('/porter/hostel-bookings/', { params }),
  hostelStats: () => api.get('/porter/hostel-bookings/stats/'),
  porterArchive: (params) => api.get('/porter/archive/', { params }),
  roomList: () => api.get('/porter/rooms/'),
  roomOccupants: (roomId) => api.get(`/porter/rooms/${roomId}/occupants/`),
}

export default api
