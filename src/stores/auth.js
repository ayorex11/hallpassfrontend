import { defineStore } from 'pinia'
import { authAPI } from '../services/api'
import router from '../router'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: localStorage.getItem('hp_access') || null,
    refreshToken: localStorage.getItem('hp_refresh') || null,
    user: JSON.parse(localStorage.getItem('hp_user') || 'null'),
    role: localStorage.getItem('hp_role') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    firstName: (state) => state.user?.full_name?.split(' ')[0] || 'User',
    matricNumber: (state) => state.user?.student_profile?.matric_number || null,
  },

  actions: {
    _persistTokens(access, refresh) {
      this.accessToken = access
      this.refreshToken = refresh
      localStorage.setItem('hp_access', access)
      if (refresh) localStorage.setItem('hp_refresh', refresh)
    },

    _persistUser() {
      if (this.user) {
        localStorage.setItem('hp_user', JSON.stringify(this.user))
      } else {
        localStorage.removeItem('hp_user')
      }
      if (this.role) {
        localStorage.setItem('hp_role', this.role)
      } else {
        localStorage.removeItem('hp_role')
      }
    },

    _applyUser(user) {
      if (user && typeof user === 'object') {
        this.user = user
        this.role = user.role ?? this.role
        this._persistUser()
      }
    },

    _applyLoginResponse(payload) {
      const tokens = payload?.tokens ?? {}
      const access = tokens.access ?? payload.access ?? payload.access_token
      const refresh = tokens.refresh ?? payload.refresh ?? payload.refresh_token
      if (access) this._persistTokens(access, refresh)

      const user = payload?.user ?? (payload?.email ? payload : null)
      if (user && typeof user === 'object') {
        this.user = user
        this.role = user.role ?? payload.role ?? null
      } else {
        this.role = payload?.role ?? null
      }
      this._persistUser()
    },

    async login(credentials) {
      const { data } = await authAPI.login(credentials)
      this._applyLoginResponse(data)
      if (!this.accessToken) {
        throw new Error('Login response did not include an access token')
      }
      return this.role
    },

    async fetchMe() {
      const { data } = await authAPI.me()
      this._applyUser(data)
      return data
    },

    async updateProfile(payload) {
      const { data } = await authAPI.updateProfile(payload)
      this._applyUser(data)
      return data
    },

    async changePassword(payload) {
      await authAPI.changePassword(payload)
    },

    async refreshAccessToken() {
      const { data } = await authAPI.refresh(this.refreshToken)
      const tokens = data?.tokens ?? data
      const access = tokens.access ?? data.access
      if (!access) throw new Error('Token refresh failed')
      this.accessToken = access
      localStorage.setItem('hp_access', access)
      const refresh = tokens.refresh ?? data.refresh
      if (refresh) {
        this.refreshToken = refresh
        localStorage.setItem('hp_refresh', refresh)
      }
      return access
    },

    async logout() {
      const refresh = this.refreshToken
      try {
        if (this.accessToken) {
          await authAPI.logout(refresh)
        }
      } catch {
        /* clear locally even if API fails */
      }
      this.accessToken = null
      this.refreshToken = null
      this.user = null
      this.role = null
      localStorage.removeItem('hp_access')
      localStorage.removeItem('hp_refresh')
      localStorage.removeItem('hp_user')
      localStorage.removeItem('hp_role')
      router.push('/')
    },

    getHomeRoute() {
      if (this.role === 'admin') return '/admin'
      if (this.role === 'porter') return '/porter'
      if (this.role === 'student') return '/home'
      return '/login'
    },
  },
})
