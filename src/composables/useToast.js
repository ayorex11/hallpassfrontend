import { useUiStore } from '../stores/ui'

export function useToast() {
  const ui = useUiStore()

  return {
    success: (message) => ui.showToast(message, 'success'),
    error: (message) => ui.showToast(message, 'error'),
    warning: (message) => ui.showToast(message, 'warning'),
    info: (message) => ui.showToast(message, 'info'),
  }
}
