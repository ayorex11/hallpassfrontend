import { defineStore } from 'pinia'
import { bookingAPI } from '../services/api'

export const useBookingStore = defineStore('booking', {
  state: () => ({
    activeHold: null,
    holdCode: localStorage.getItem('hp_hold_code') || null,
    expiresAt: localStorage.getItem('hp_expires_at') || null,
    myBookings: [],
    currentBooking: null,
    paymentUrl: null,
    loading: false,
    error: null,
  }),

  actions: {
    setHoldSession(hold) {
      this.activeHold = hold
      this.holdCode = hold.hold_code || hold.code
      this.expiresAt = hold.expires_at
      if (this.holdCode) localStorage.setItem('hp_hold_code', this.holdCode)
      if (this.expiresAt) localStorage.setItem('hp_expires_at', this.expiresAt)
    },

    clearHold() {
      this.activeHold = null
      this.holdCode = null
      this.expiresAt = null
      this.paymentUrl = null
      localStorage.removeItem('hp_hold_code')
      localStorage.removeItem('hp_expires_at')
    },

    async fetchHoldStatus(holdCode) {
      const { data } = await bookingAPI.holdStatus(holdCode)
      this.activeHold = data
      this.expiresAt = data.expires_at
      return data
    },

    async soloInitiate(payload) {
      this.loading = true
      try {
        const { data } = await bookingAPI.soloInitiate(payload)
        this.paymentUrl = data.paystack_authorization_url || data.authorization_url
        if (data.hold_code) this.setHoldSession(data)
        return data
      } finally {
        this.loading = false
      }
    },

    async groupCreateHold(payload) {
      const { data } = await bookingAPI.groupCreateHold(payload)
      this.setHoldSession(data)
      return data
    },

    async groupJoinHold(payload) {
      const { data } = await bookingAPI.groupJoinHold(payload)
      this.setHoldSession(data)
      return data
    },

    async groupInitiatePayment(payload) {
      const { data } = await bookingAPI.groupInitiatePayment(payload)
      this.paymentUrl = data.paystack_authorization_url || data.authorization_url
      return data
    },

    async fetchMyBookings() {
      this.loading = true
      try {
        const { data } = await bookingAPI.myBookings()
        this.myBookings = Array.isArray(data) ? data : data.results || []
        return this.myBookings
      } finally {
        this.loading = false
      }
    },

    async fetchBookingDetail(ref) {
      this.loading = true
      try {
        const { data } = await bookingAPI.bookingDetail(ref)
        this.currentBooking = data
        return data
      } finally {
        this.loading = false
      }
    },
  },
})
