'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

interface Service {
  id: number
  name: string
  description: string
  price_range: string
}

interface Provider {
  provider_id: number
  service_category: string
  bio: string
  experience_years: number
  verified: number
  rating_avg: string
  profile_photo_url: string | null
  provider_name: string
  phone: string
  services: Service[]
  reviews: { rating: number; comment: string; reviewer_name: string }[]
  location_city: string | null
}

const categories = [
  'All',
  'Plumber',
  'Electrician',
  'Carpenter',
  'Painter',
  'AC Repair',
  'Pest Control',
  'Cleaning',
  'Appliance Repair',
]

const categoryIcons: Record<string, string> = {
  Plumber: '🔧',
  Electrician: '⚡',
  Carpenter: '🪚',
  Painter: '🎨',
  'AC Repair': '❄️',
  'Pest Control': '🐛',
  Cleaning: '🧹',
  'Appliance Repair': '🔌',
}

function BrowseContent() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()

  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const [bookingFor, setBookingFor] = useState<{ providerId: number; serviceId: number; serviceName: string; providerName: string } | null>(null)
  const [scheduledTime, setScheduledTime] = useState('')
  const [address, setAddress] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [locationFilter, setLocationFilter] = useState('')

  useEffect(() => {
  const cat = searchParams.get('category')
  const loc = searchParams.get('location')
  if (cat && categories.includes(cat)) {
    setSelectedCategory(cat)
  }
  if (loc) {
    setLocationFilter(loc)
  }
}, [searchParams])

useEffect(() => {
  fetchProviders(selectedCategory, locationFilter)
}, [selectedCategory, locationFilter])

  async function fetchProviders(category: string, location: string) {
  setLoading(true)
  try {
    const params = new URLSearchParams()
    if (category !== 'All') params.set('category', category)
    if (location) params.set('location', location)
    const url = `/api/browse${params.toString() ? '?' + params.toString() : ''}`
    const res = await fetch(url)
    const data = await res.json()
    setProviders(data.providers || [])
  } catch (err) {
    console.error(err)
  } finally {
    setLoading(false)
  }
}

  function openBookingForm(providerId: number, serviceId: number, serviceName: string, providerName: string) {
    setBookingFor({ providerId, serviceId, serviceName, providerName })
    setScheduledTime('')
    setAddress('')
    setBookingError('')
    setBookingSuccess('')
  }

  function closeBookingForm() {
    setBookingFor(null)
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!bookingFor) return
    setBookingError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_id: bookingFor.providerId,
          service_id: bookingFor.serviceId,
          scheduled_time: scheduledTime,
          address,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setBookingError(data.error || 'Something went wrong')
        setSubmitting(false)
        return
      }
      setBookingSuccess('Booking request sent! The provider will respond soon.')
      setSubmitting(false)
    } catch (err) {
      setBookingError('Failed to connect to server')
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-8">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-3xl sm:text-4xl font-extrabold text-ink"
          >
            Find a Local Service Provider
          </motion.h1>
          <p className="mt-2 text-muted">Browse verified providers near you and book in minutes.</p>

          {/* Category pills */}
          <div className="mt-6 flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                  selectedCategory === cat
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-muted border-slate-200 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {cat !== 'All' && <span className="mr-1.5">{categoryIcons[cat]}</span>}
                {cat}
              </button>
            ))}
          </div>
          <div className="mt-4 max-w-sm">
  <input
    type="text"
    value={locationFilter}
    onChange={(e) => setLocationFilter(e.target.value)}
    placeholder="Filter by city or area..."
    className="w-full px-4 py-2.5 rounded-full border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white"
  />
</div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse h-48" />
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-muted">No providers found for this category yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {providers.map((p, i) => (
              <motion.div
                key={p.provider_id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg shrink-0 overflow-hidden">
  {p.profile_photo_url ? (
    <img src={p.profile_photo_url} alt={p.provider_name} className="w-full h-full object-cover" />
  ) : (
    p.provider_name.charAt(0).toUpperCase()
  )}
</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-ink text-base">
                          {p.provider_name}
                          {p.verified ? <span className="ml-1.5 text-secondary text-sm">✓ Verified</span> : null}
                        </h3>
                        <p className="text-sm text-muted mt-0.5">
  {categoryIcons[p.service_category]} {p.service_category} · {p.experience_years} yrs experience
  {p.location_city && <> · 📍 {p.location_city}</>}
</p>
                      </div>
                      <div className="flex items-center gap-1 text-accent text-sm font-semibold shrink-0">
                        ⭐ {Number(p.rating_avg).toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>

                {p.bio && <p className="text-sm text-ink/70 mt-4 leading-relaxed">{p.bio}</p>}

                {p.services.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    {p.services.map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-ink">{s.name}</p>
                          {s.price_range && <p className="text-xs text-muted">Starting at ₹{s.price_range}</p>}
                        </div>
                        {session ? (
                          <button
                            onClick={() => openBookingForm(p.provider_id, s.id, s.name, p.provider_name)}
                            className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold hover:bg-blue-700 transition-colors shrink-0"
                          >
                            Book Now
                          </button>
                        ) : (
                          <a href="/login" className="text-xs text-primary font-medium shrink-0">
                            Log in to book
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-muted mt-4 flex items-center gap-1.5">
  📞 {p.phone}
</p>

{p.reviews && p.reviews.length > 0 && (
  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
    {p.reviews.map((r, idx) => (
      <div key={idx} className="text-xs">
        <span className="text-accent">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
        {r.comment && <span className="text-muted ml-1.5">"{r.comment}"</span>}
        <span className="text-muted/70 ml-1.5">— {r.reviewer_name}</span>
      </div>
    ))}
  </div>
)}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingFor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={closeBookingForm}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl p-7 w-full max-w-md"
            >
              <h3 className="text-lg font-bold text-ink">Book {bookingFor.serviceName}</h3>
              <p className="text-sm text-muted mt-1">with {bookingFor.providerName}</p>

              {bookingSuccess ? (
                <div className="mt-6">
                  <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-4">
                    {bookingSuccess}
                  </div>
                  <button
                    onClick={closeBookingForm}
                    className="mt-5 w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="mt-6 flex flex-col gap-4">
                  <div>
                    <label className="text-sm font-medium text-ink">Preferred Date & Time</label>
                    <input
                      type="datetime-local"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      required
                      className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-ink">Your Address</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      rows={3}
                      className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                  </div>

                  {bookingError && (
                    <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {bookingError}
                    </p>
                  )}

                  <div className="flex gap-3 mt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Confirm Booking'}
                    </button>
                    <button
                      type="button"
                      onClick={closeBookingForm}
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
    </div>
  )
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <BrowseContent />
    </Suspense>
  )
}