'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'

const categories = [
  { name: 'Plumber', icon: '🔧' },
  { name: 'Electrician', icon: '⚡' },
  { name: 'Carpenter', icon: '🪚' },
  { name: 'Painter', icon: '🎨' },
  { name: 'AC Repair', icon: '❄️' },
  { name: 'Pest Control', icon: '🐛' },
  { name: 'Cleaning', icon: '🧹' },
  { name: 'Appliance Repair', icon: '🔌' },
]

export default function ProviderSetupPage() {
  const router = useRouter()
  const { data: session, status } = useSession()

  const [form, setForm] = useState({
  service_category: '',
  bio: '',
  experience_years: '',
  location_city: '',
})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/provider/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      router.push('/provider-dashboard')
    } catch (err) {
      setError('Failed to connect to server')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center px-5 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 sm:p-10 w-full max-w-lg"
      >
        <h1 className="text-2xl font-bold text-ink">Set Up Your Provider Profile</h1>
        <p className="text-sm text-muted mt-1.5">Logged in as {session.user?.email}</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <div>
            <label className="text-sm font-medium text-ink mb-2 block">Service Category</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setForm({ ...form, service_category: cat.name })}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    form.service_category === cat.name
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-white text-muted border-slate-200 hover:border-primary/40'
                  }`}
                >
                  <span>{cat.icon}</span> {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink">About You</label>
            <textarea
              name="bio"
              placeholder="Tell customers about yourself and your experience"
              value={form.bio}
              onChange={handleChange}
              rows={4}
              className="mt-1.5 w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-ink">Years of Experience</label>
            <input
              type="number"
              name="experience_years"
              placeholder="e.g., 5"
              value={form.experience_years}
              onChange={handleChange}
              min={0}
              className="mt-1.5 w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow"
            />
          </div>

          <div>
  <label className="text-sm font-medium text-ink">City / Area</label>
  <input
    type="text"
    name="location_city"
    placeholder="e.g., Bhubaneswar, Jagamara"
    value={form.location_city}
    onChange={handleChange}
    required
    className="mt-1.5 w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-shadow"
  />
</div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !form.service_category}
            className="mt-1 w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm hover:shadow-md"
          >
            {loading ? 'Saving...' : 'Create Profile'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}