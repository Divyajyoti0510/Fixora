'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import ChatWidget from '../components/ChatWidget'

interface Service {
  id: number
  name: string
  description: string
  price_range: string
}

interface Booking {
  has_unread?: number
  id: number
  service_name: string
  customer_name: string
  customer_phone: string
  scheduled_time: string
  address: string
  status: string
  created_at: string
}

export default function ProviderDashboard() {
  const { data: session, status } = useSession()
  const [services, setServices] = useState<Service[]>([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [chatBookingId, setChatBookingId] = useState<number | null>(null)

  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')

  const [form, setForm] = useState({ name: '', description: '', price_range: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
  if (status === 'authenticated') {
    fetchServices()
    fetchProfile()
    const interval = setInterval(fetchBookings, 10000)
    return () => clearInterval(interval)
  }
}, [status])

  async function fetchServices() {
    try {
      const res = await fetch('/api/provider/services')
      const data = await res.json()
      setServices(data.services || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingServices(false)
    }
  }

  async function fetchProfile() {
  try {
    const res = await fetch('/api/provider/profile')
    const data = await res.json()
    if (data.profile?.profile_photo_url) {
      setPhotoUrl(data.profile.profile_photo_url)
    }
  } catch (err) {
    console.error(err)
  }
}

  

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0]
  if (!file) return

  setPhotoError('')
  setUploadingPhoto(true)

  const formData = new FormData()
  formData.append('photo', file)

  try {
    const res = await fetch('/api/provider/upload-photo', {
      method: 'POST',
      body: formData,
    })
    const data = await res.json()

    if (!res.ok) {
      setPhotoError(data.error || 'Upload failed')
      setUploadingPhoto(false)
      return
    }

    setPhotoUrl(data.url)
    setUploadingPhoto(false)
  } catch (err) {
    setPhotoError('Failed to connect to server')
    setUploadingPhoto(false)
  }
}

  async function fetchBookings() {
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setBookings(data.bookings || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingBookings(false)
    }
  }

  async function updateBookingStatus(bookingId: number, newStatus: string) {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) fetchBookings()
    } catch (err) {
      console.error(err)
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/provider/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        setSubmitting(false)
        return
      }
      setForm({ name: '', description: '', price_range: '' })
      fetchServices()
      setSubmitting(false)
    } catch (err) {
      setError('Failed to connect to server')
      setSubmitting(false)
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

  const pendingBookings = bookings.filter((b) => b.status === 'pending')
  const otherBookings = bookings.filter((b) => b.status !== 'pending')
  const orderedBookings = [...pendingBookings, ...otherBookings]

  return (
    <div className="bg-background min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 text-white">
  <div className="max-w-7xl mx-auto px-6 py-10 flex items-center gap-6">
    <div className="relative shrink-0">
      <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center overflow-hidden">
        {photoUrl ? (
          <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl font-bold">
            {session.user?.name?.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white text-primary flex items-center justify-center text-xs cursor-pointer shadow-md hover:bg-blue-50 transition-colors">
        📷
        <input
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
          disabled={uploadingPhoto}
        />
      </label>
    </div>

    <div>
      <h1 className="text-4xl font-bold">
          Welcome back 👋
      </h1>
      <p className="mt-2 text-blue-100">
          {session.user?.name}
      </p>
      <p className="text-blue-100">
          Manage your bookings, services and earnings.
      </p>
      {uploadingPhoto && <p className="text-xs text-white/80 mt-1">Uploading photo...</p>}
      {photoError && <p className="text-xs text-red-200 mt-1">{photoError}</p>}
    </div>
  </div>
</div>

      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 flex flex-col gap-12">
        {/* Booking Requests */}
        <section>
          <h2 className="text-lg font-bold text-ink mb-4">Booking Requests</h2>
          {loadingBookings ? (
            <p className="text-sm text-muted">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-muted">
              No bookings yet.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {orderedBookings.map((b, i) => (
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
                      <p className="text-sm text-muted mt-0.5">{b.customer_name} · 📞 {b.customer_phone}</p>
                    </div>
                    <span className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full border shrink-0 ${statusStyle(b.status)}`}>
                      {b.status}
                    </span>
                  </div>

                  <p className="text-sm text-ink/70 mt-3">🗓️ {formatDate(b.scheduled_time)}</p>
                  <p className="text-sm text-muted mt-1">📍 {b.address}</p>

                  {b.status === 'pending' && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => updateBookingStatus(b.id, 'accepted')}
                        className="px-4 py-2 rounded-full bg-green-500 text-white text-xs font-semibold hover:bg-green-600 transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => updateBookingStatus(b.id, 'rejected')}
                        className="px-4 py-2 rounded-full border border-red-300 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {b.status === 'accepted' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'completed')}
                      className="mt-4 px-4 py-2 rounded-full border border-primary/30 text-primary text-xs font-semibold hover:bg-blue-50 transition-colors"
                    >
                      Mark Completed
                    </button>
                  )}


                  {(b.status === 'accepted' || b.status === 'completed') && (
  <button
    onClick={() => setChatBookingId(b.id)}
    className="mt-2 px-4 py-2 rounded-full border border-primary/30 text-primary text-xs font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-1.5 relative"
  >
    💬 Message {b.customer_name}
    {!!b.has_unread && (
      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
    )}
  </button>
)}
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Add Service */}
        <section>
          <h2 className="text-lg font-bold text-ink mb-4">Add a New Service</h2>
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
            <input
              type="text"
              name="name"
              placeholder="Service name (e.g., Pipe Leak Repair)"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow"
            />
            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow resize-none"
            />
            <input
              type="text"
              name="price_range"
              placeholder="Price range (e.g., 500 - 1000)"
              value={form.price_range}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow"
            />
            {error && (
              <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {submitting ? 'Adding...' : 'Add Service'}
            </button>
          </form>
        </section>

        {/* Your Services */}
        <section>
          <h2 className="text-lg font-bold text-ink mb-4">Your Services</h2>
          {loadingServices ? (
            <p className="text-sm text-muted">Loading services...</p>
          ) : services.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-muted">
              No services added yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <p className="font-semibold text-ink text-sm">{s.name}</p>
                  {s.price_range && <p className="text-xs text-muted mt-1">₹{s.price_range}</p>}
                  {s.description && <p className="text-sm text-ink/70 mt-2">{s.description}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <ChatWidget
  bookingId={chatBookingId || 0}
  otherPartyName={bookings.find((b) => b.id === chatBookingId)?.customer_name || 'Customer'}
  isOpen={chatBookingId !== null}
  onClose={() => setChatBookingId(null)}
/>
    </div>
  )
}