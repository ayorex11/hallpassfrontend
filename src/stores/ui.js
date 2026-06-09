import { defineStore } from 'pinia'

let toastId = 0

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
    isLoading: false,
  }),

  actions: {
    showToast(message, type = 'info') {
      const id = ++toastId
      this.toasts.push({ id, message, type })
      setTimeout(() => this.removeToast(id), 4000)
      return id
    },

    removeToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },

    setLoading(value) {
      this.isLoading = value
    },
  },
})
