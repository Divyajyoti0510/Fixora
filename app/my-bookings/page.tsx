'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import ChatWidget from '../components/ChatWidget'


interface Booking {
  has_unread?: number
  id: number
  service_name: string
  provider_name?: string | null
  provider_phone?: string | null
  customer_name?: string | null
  customer_phone?: string | null
  scheduled_time: string
  address: string
  status: string
  created_at: string
  has_review?: number
  payment_status: string
  amount: string | null
}

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function MyBookingsPage() {
  const { data: session, status } = useSession()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [chatBookingId, setChatBookingId] = useState<number | null>(null)

  const [payingId, setPayingId] = useState<number | null>(null)
  const [payError, setPayError] = useState('')

  const [reviewFor, setReviewFor] = useState<Booking | null>(null)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function getDisplayName(booking: Booking) {
    return (session?.user as any)?.role === 'provider'
      ? booking.customer_name
      : booking.provider_name
  }

  function getDisplayPhone(booking: Booking) {
    return (session?.user as any)?.role === 'provider'
      ? booking.customer_phone
      : booking.provider_phone
  }

  useEffect(() => {
  if (status === 'authenticated') {
    fetchBookings()
    const interval = setInterval(fetchBookings, 10000)
    return () => clearInterval(interval)
  }
}, [status])

  async function fetchBookings() {
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setBookings(data.bookings || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function formatDate(dateString: string) {
    const d = new Date(dateString)
    return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  }

  function statusStyle(s: string) {
    if (s === 'pending') return 'bg-amber-50 text-accent border-amber-200'
    if (s === 'accepted') return 'bg-green-50 text-green-600 border-green-200'
    if (s === 'rejected' || s === 'cancelled') return 'bg-red-50 text-red-500 border-red-200'
    if (s === 'completed') return 'bg-blue-50 text-primary border-blue-200'
    return 'bg-slate-50 text-muted border-slate-200'
  }

  function statusMessage(s: string) {
    if (s === 'pending') return 'Waiting for provider to respond'
    if (s === 'accepted') return 'Confirmed — provider will arrive as scheduled'
    if (s === 'rejected') return 'Provider declined this request'
    if (s === 'cancelled') return 'Booking was cancelled'
    if (s === 'completed') return 'Service completed'
    return ''
  }

  async function handlePayment(booking: Booking) {
    setPayError('')
    setPayingId(booking.id)

    const amount = booking.amount ? Number(booking.amount) : 500

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: booking.id, amount }),
      })
      const data = await res.json()

      if (!res.ok) {
        setPayError(data.error || 'Could not start payment')
        setPayingId(null)
        return
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: 'Fixora',
        description: booking.service_name,
        order_id: data.orderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                booking_id: booking.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })
            if (verifyRes.ok) {
              fetchBookings()
            } else {
              setPayError('Payment verification failed')
            }
          } catch (err) {
            setPayError('Payment verification failed')
          } finally {
            setPayingId(null)
          }
        },
        modal: {
          ondismiss: function () {
            setPayingId(null)
          },
        },
        prefill: {
          name: session?.user?.name || '',
          email: session?.user?.email || '',
        },
        theme: {
          color: '#2563EB',
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      setPayError('Failed to connect to server')
      setPayingId(null)
    }
  }

  function openReviewForm(b: Booking) {
    setReviewFor(b)
    setRating(0)
    setHoverRating(0)
    setComment('')
    setReviewError('')
    setReviewSuccess('')
  }

  function closeReviewForm() {
    setReviewFor(null)
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!reviewFor) return
    if (rating === 0) {
      setReviewError('Please select a star rating')
      return
    }

    setReviewError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: reviewFor.id, rating, comment }),
      })
      const data = await res.json()

      if (!res.ok) {
        setReviewError(data.error || 'Something went wrong')
        setSubmitting(false)
        return
      }

      setReviewSuccess('Thanks for your feedback!')
      setSubmitting(false)
      fetchBookings()
    } catch (err) {
      setReviewError('Failed to connect to server')
      setSubmitting(false)
    }
  }

  if (status === 'loading') {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading...</div>
  }

  if (!session) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center px-5">
        <p className="text-muted">You need to log in first.</p>
        <a href="/login" className="text-primary font-medium hover:underline">Go to Login</a>
      </div>
    )
  }

  const chatTargetBooking = bookings.find((b) => b.id === chatBookingId)
  const chatOtherPartyName = chatTargetBooking ? (getDisplayName(chatTargetBooking) || 'User') : 'User'

  return (
    <div className="bg-background min-h-screen">
      <div className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 pb-8">
          <h1 className="text-3xl font-extrabold text-ink">My Bookings</h1>
          <p className="mt-1.5 text-muted">Track the status of your service requests</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
        {loading ? (
          <p className="text-sm text-muted">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-muted mb-4">You haven't booked anything yet.</p>
            <a href="/browse" className="text-primary font-medium hover:underline text-sm">
              Browse services →
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {bookings.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="font-semibold text-ink text-sm">{b.service_name}</p>
                    <p className="text-sm text-muted mt-0.5">
                      with <span className="font-medium">{getDisplayName(b) || 'Unknown'}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted">
                      <span>📞</span>
                      <span>{getDisplayPhone(b) || 'Phone not available'}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full border shrink-0 ${statusStyle(b.status)}`}>
                    {b.status}
                  </span>
                </div>

                <p className="text-sm text-ink/70 mt-3">🗓️ {formatDate(b.scheduled_time)}</p>
                <p className="text-sm text-muted mt-1">📍 {b.address}</p>
                <p className={`text-sm mt-3 font-medium ${statusStyle(b.status).split(' ')[1]}`}>
                  {statusMessage(b.status)}
                </p>

                {(b.status === 'accepted' || b.status === 'completed') && (
  <button
    onClick={() => setChatBookingId(b.id)}
    className="mt-3 mr-2 px-4 py-2 rounded-full border border-primary/30 text-primary text-xs font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-1.5 relative"
  >
    💬 Message {getDisplayName(b) || 'them'}
    {!!b.has_unread && (
      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
    )}
  </button>
)}

                {b.status === 'accepted' && (
                  b.payment_status === 'paid' ? (
                    <p className="text-xs text-green-600 mt-3 font-medium">✓ Payment completed</p>
                  ) : (
                    <div className="mt-4">
                      <button
                        onClick={() => handlePayment(b)}
                        disabled={payingId === b.id}
                        className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
                      >
                        {payingId === b.id ? 'Opening checkout...' : '💳 Pay Now'}
                      </button>
                      {payError && payingId === null && (
                        <p className="text-xs text-red-500 mt-2">{payError}</p>
                      )}
                    </div>
                  )
                )}

                {b.status === 'completed' && (
                  b.has_review ? (
                    <p className="text-xs text-green-600 mt-3 font-medium">✓ You reviewed this service</p>
                  ) : (
                    <button
                      onClick={() => openReviewForm(b)}
                      className="mt-4 px-4 py-2 rounded-full bg-accent text-white text-xs font-semibold hover:bg-amber-600 transition-colors"
                    >
                      ⭐ Leave a Review
                    </button>
                  )
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {reviewFor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={closeReviewForm}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl p-7 w-full max-w-md"
            >
              <h3 className="text-lg font-bold text-ink">Rate your experience</h3>
              <p className="text-sm text-muted mt-1">
                {reviewFor.service_name} with {getDisplayName(reviewFor) || 'them'}
              </p>

              {reviewSuccess ? (
                <div className="mt-6">
                  <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-4">
                    {reviewSuccess}
                  </div>
                  <button
                    onClick={closeReviewForm}
                    className="mt-5 w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-6 flex flex-col gap-4">
                  <div className="flex justify-center gap-1 text-3xl">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-110"
                      >
                        <span className={(hoverRating || rating) >= star ? 'text-accent' : 'text-slate-200'}>
                          ★
                        </span>
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-ink">Comment (optional)</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      placeholder="How was the service?"
                      className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                  </div>

                  {reviewError && (
                    <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {reviewError}
                    </p>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                    <button
                      type="button"
                      onClick={closeReviewForm}
                      className="px-5 py-3 rounded-xl border border-slate-200 text-muted text-sm font-medium hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatWidget
        bookingId={chatBookingId || 0}
        otherPartyName={chatOtherPartyName}
        isOpen={chatBookingId !== null}
        onClose={() => setChatBookingId(null)}
      />
    </div>
  )
}