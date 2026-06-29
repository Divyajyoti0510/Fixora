'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

interface User {
  id: number
  name: string
  email: string
  role: string
  phone: string
  is_admin: number
  created_at: string
}

interface Provider {
  id: number
  service_category: string
  bio: string
  experience_years: number
  verified: number
  rating_avg: string
  location_city: string | null
  user_id: number
  name: string
  email: string
  phone: string
  created_at: string
}

interface Booking {
  id: number
  status: string
  payment_status: string
  amount: string | null
  scheduled_time: string
  address: string
  created_at: string
  service_name: string
  customer_name: string
  customer_email: string
  provider_name: string
  provider_email: string
}

interface Review {
  id: number
  rating: number
  comment: string
  created_at: string
  reviewer_name: string
  provider_name: string
}

type Tab = 'providers' | 'users' | 'bookings' | 'reviews'

export default function AdminPage() {
  const { data: session, status } = useSession()
  const [tab, setTab] = useState<Tab>('providers')

  const [users, setUsers] = useState<User[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  const isAdmin = (session?.user as any)?.is_admin

  useEffect(() => {
    if (status === 'authenticated' && isAdmin) {
      fetchAll()
    }
  }, [status, isAdmin])

  async function fetchAll() {
    setLoading(true)
    try {
      const [u, p, b, r] = await Promise.all([
        fetch('/api/admin/users').then((res) => res.json()),
        fetch('/api/admin/providers').then((res) => res.json()),
        fetch('/api/admin/bookings').then((res) => res.json()),
        fetch('/api/admin/reviews').then((res) => res.json()),
      ])
      setUsers(u.users || [])
      setProviders(p.providers || [])
      setBookings(b.bookings || [])
      setReviews(r.reviews || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function toggleVerified(providerId: number, currentlyVerified: number) {
    try {
      await fetch('/api/admin/providers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider_id: providerId, verified: !currentlyVerified }),
      })
      fetchAll()
    } catch (err) {
      console.error(err)
    }
  }

  async function deleteUser(userId: number) {
    if (!confirm('Delete this user permanently? This also removes their bookings, services, and reviews.')) return
    try {
      await fetch(`/api/admin/users?id=${userId}`, { method: 'DELETE' })
      fetchAll()
    } catch (err) {
      console.error(err)
    }
  }

  async function deleteReview(reviewId: number) {
    if (!confirm('Delete this review permanently?')) return
    try {
      await fetch(`/api/admin/reviews?id=${reviewId}`, { method: 'DELETE' })
      fetchAll()
    } catch (err) {
      console.error(err)
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-IN', { dateStyle: 'medium' })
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

  if (!session || !isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center px-5">
        <p className="text-muted">You don't have access to this page.</p>
        <a href="/" className="text-primary font-medium hover:underline">Go home</a>
      </div>
    )
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'providers', label: 'Providers', count: providers.length },
    { key: 'users', label: 'Users', count: users.length },
    { key: 'bookings', label: 'Bookings', count: bookings.length },
    { key: 'reviews', label: 'Reviews', count: reviews.length },
  ]

  return (
    <div className="bg-background min-h-screen">
      <div className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-8">
          <h1 className="text-3xl font-extrabold text-ink">Admin Panel</h1>
          <p className="mt-1.5 text-muted">Manage providers, users, bookings, and reviews</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                tab === t.key
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white text-muted border-slate-200 hover:border-primary/40'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading data...</p>
        ) : (
          <>
            {tab === 'providers' && (
              <div className="flex flex-col gap-3">
                {providers.length === 0 && <p className="text-sm text-muted">No providers yet.</p>}
                {providers.map((p) => (
                  <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink text-sm">
                        {p.name} {p.verified ? <span className="text-secondary text-xs">✓ Verified</span> : <span className="text-amber-500 text-xs">Unverified</span>}
                      </p>
                      <p className="text-sm text-muted mt-0.5">
                        {p.service_category} · {p.experience_years} yrs · {p.location_city || 'No city set'}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{p.email} · {p.phone}</p>
                      <p className="text-xs text-muted mt-0.5">⭐ {Number(p.rating_avg).toFixed(1)} · Joined {formatDate(p.created_at)}</p>
                    </div>
                    <button
                      onClick={() => toggleVerified(p.id, p.verified)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                        p.verified
                          ? 'border border-red-300 text-red-500 hover:bg-red-50'
                          : 'bg-secondary text-white hover:bg-cyan-600'
                      }`}
                    >
                      {p.verified ? 'Unverify' : 'Verify'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'users' && (
              <div className="flex flex-col gap-3">
                {users.map((u) => (
                  <div key={u.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink text-sm">
                        {u.name} {!!u.is_admin && <span className="text-primary text-xs">(Admin)</span>}
                      </p>
                      <p className="text-sm text-muted mt-0.5">{u.email} · {u.phone || 'No phone'}</p>
                      <p className="text-xs text-muted mt-0.5 capitalize">{u.role} · Joined {formatDate(u.created_at)}</p>
                    </div>
                    {!u.is_admin && (
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="px-4 py-2 rounded-full border border-red-300 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors shrink-0"
                      >
                        Delete User
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="flex flex-col gap-3">
                {bookings.length === 0 && <p className="text-sm text-muted">No bookings yet.</p>}
                {bookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="font-semibold text-ink text-sm">{b.service_name}</p>
                        <p className="text-sm text-muted mt-0.5">
                          {b.customer_name} ({b.customer_email}) → {b.provider_name} ({b.provider_email})
                        </p>
                      </div>
                      <span className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full border shrink-0 ${statusStyle(b.status)}`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-2">
                      📅 {formatDate(b.scheduled_time)} · 📍 {b.address} · 💳 {b.payment_status} {b.amount ? `(₹${b.amount})` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reviews' && (
              <div className="flex flex-col gap-3">
                {reviews.length === 0 && <p className="text-sm text-muted">No reviews yet.</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex justify-between items-start gap-3">
                    <div>
                      <p className="text-accent text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                      <p className="text-sm text-ink mt-1">{r.comment || <span className="text-muted italic">No comment</span>}</p>
                      <p className="text-xs text-muted mt-1">{r.reviewer_name} reviewed {r.provider_name} · {formatDate(r.created_at)}</p>
                    </div>
                    <button
                      onClick={() => deleteReview(r.id)}
                      className="px-4 py-2 rounded-full border border-red-300 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}