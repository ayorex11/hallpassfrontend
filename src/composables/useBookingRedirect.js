import { useBookingStore } from '../stores/booking'

/** After hold completes, find the student's latest booking and return receipt path. */
export async function getReceiptPathAfterHold() {
  const bookingStore = useBookingStore()
  const bookings = await bookingStore.fetchMyBookings()
  const ref = bookings[0]?.booking_reference || bookings[0]?.reference
  return ref ? `/receipt/${ref}` : null
}
