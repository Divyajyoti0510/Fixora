'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

const categories = [
  { name: 'Plumber', icon: '🔧' },
  { name: 'Electrician', icon: '⚡' },
  { name: 'Carpenter', icon: '🪚' },
  { name: 'Painter', icon: '🎨' },
  { name: 'AC Repair', icon: '❄️' },
  { name: 'Cleaning', icon: '🧹' },
]

const steps = [
  { title: 'Search Service', desc: 'Tell us what you need and where you are.', icon: '🔍' },
  { title: 'Book Provider', desc: 'Pick a verified pro and choose your time slot.', icon: '📅' },
  { title: 'Get Job Done', desc: 'Your pro arrives, does the work, you relax.', icon: '✅' },
]

const stats = [
  { value: '10,000+', label: 'Jobs Completed' },
  { value: '5,000+', label: 'Providers' },
  { value: '50+', label: 'Cities Served' },
  { value: '4.8', label: 'Average Rating' },
]

const testimonials = [
  {
    name: 'Anjali R.',
    text: 'Booked an electrician within minutes. He showed up on time and fixed the issue fast. Super smooth experience.',
    rating: 5,
  },
  {
    name: 'Rohit M.',
    text: 'The plumber I found was professional and reasonably priced. Will definitely use Fixora again.',
    rating: 5,
  },
  {
    name: 'Priya S.',
    text: 'Loved how easy it was to compare providers and book instantly. No back and forth calls needed.',
    rating: 4,
  },
]

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: 'easeOut' as const },
}

export default function Home() {
  const router = useRouter()
  const [service, setService] = useState('')
  const [location, setLocation] = useState('')

  function handleSearch(e: React.FormEvent) {
  e.preventDefault()
  const params = new URLSearchParams()
  if (service) params.set('category', service)
  if (location) params.set('location', location)
  router.push(`/browse?${params.toString()}`)
}

  return (
    <div className="bg-background">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-secondary/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-20 pb-24 text-center relative">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink tracking-tight leading-[1.1]"
          >
            Find Trusted Local <span className="text-primary">Professionals</span> Near You
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 text-base sm:text-lg text-muted max-w-2xl mx-auto"
          >
            Book verified electricians, plumbers, carpenters, cleaners, and more in minutes.
          </motion.p>

          {/* Search bar */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSearch}
            className="mt-10 bg-white rounded-2xl shadow-lg border border-slate-200 p-2 flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto"
          >
            <input
              type="text"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="Search services..."
              className="flex-1 px-4 py-3 rounded-xl outline-none text-sm text-ink placeholder:text-muted"
            />
            <div className="hidden sm:block w-px bg-slate-200" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Select location..."
              className="flex-1 px-4 py-3 rounded-xl outline-none text-sm text-ink placeholder:text-muted"
            />
            <button
              type="submit"
              className="px-7 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
            >
              Search
            </button>
          </motion.form>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-muted"
          >
            <span className="flex items-center gap-1.5">
              <span className="text-secondary">✓</span> Verified Providers
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-secondary">✓</span> Secure Booking
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-secondary">✓</span> Fast Response
            </span>
          </motion.div>
        </div>
      </section>

      {/* SERVICE CATEGORIES */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">Popular Categories</h2>
          <p className="mt-2 text-muted">Whatever you need fixed, cleaned, or built — we've got someone for it.</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Link
                href={`/browse?category=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:border-primary/30 transition-all text-center h-full"
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-sm font-semibold text-ink">{cat.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">How It Works</h2>
            <p className="mt-2 text-muted">Getting help has never been this simple.</p>
          </motion.div>

          <div className="relative grid sm:grid-cols-3 gap-10">
            <div className="hidden sm:block absolute top-7 left-[16%] right-[16%] h-px bg-slate-200" />
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="relative text-center flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-2xl shadow-md relative z-10">
                  {step.icon}
                </div>
                <h3 className="mt-5 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-muted max-w-[220px]">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-gradient-to-r from-primary to-secondary py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-white">{s.value}</div>
              <div className="mt-1 text-sm text-white/80">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">What Customers Say</h2>
          <p className="mt-2 text-muted">Real feedback from people who got the job done.</p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="text-accent text-sm mb-3">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
              <p className="text-sm text-ink/80 leading-relaxed">"{t.text}"</p>
              <p className="mt-4 text-sm font-semibold text-ink">{t.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink py-20">
        <motion.div {...fadeUp} className="max-w-3xl mx-auto px-5 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Ready to get started?</h2>
          <p className="mt-3 text-slate-300">Join thousands of customers who trust Fixora to get things done right.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/browse"
              className="px-7 py-3.5 rounded-full bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              Find a Service
            </Link>
            <Link
              href="/signup"
              className="px-7 py-3.5 rounded-full bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-colors border border-white/20"
            >
              Become a Provider
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  )
}