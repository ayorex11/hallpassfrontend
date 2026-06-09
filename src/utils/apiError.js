/** Extract a user-facing message from HallPass API error responses. */
export function getApiErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data
  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.error) return data.error
  if (data.detail) return data.detail
  if (data.message) return data.message
  if (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) {
    return data.non_field_errors[0]
  }
  const firstKey = Object.keys(data)[0]
  if (firstKey && Array.isArray(data[firstKey])) return data[firstKey][0]
  return fallback
}
