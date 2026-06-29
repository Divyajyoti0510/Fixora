'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const { data: session, status } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const role = (session?.user as any)?.role

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-ink">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm">
            F
          </span>
          Fixora
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7 text-sm font-medium text-muted">
          <Link href="/browse" className="hover:text-primary transition-colors">
            Browse Services
          </Link>
          <Link href="/provider-setup" className="hover:text-primary transition-colors">
            Become a Provider
          </Link>
          {status === 'authenticated' && role === 'customer' && (
            <Link href="/my-bookings" className="hover:text-primary transition-colors">
              My Bookings
            </Link>
          )}
          {status === 'authenticated' && role === 'provider' && (
            <Link href="/provider-dashboard" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {status === 'loading' ? null : session ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-slate-100 transition-colors text-sm font-medium text-ink"
              >
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                  {session.user?.name?.charAt(0).toUpperCase()}
                </span>
                {session.user?.name?.split(' ')[0]}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2"
                  >
                    {role === 'provider' && (
                      <Link
                        href="/provider-setup"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-ink hover:bg-slate-50"
                      >
                        Edit Profile
                      </Link>
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-slate-50"
                    >
                      Log Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-muted hover:text-primary transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden flex items-center justify-center w-9 h-9"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <div className="flex flex-col gap-1.5">
            <span className={`block w-6 h-0.5 bg-ink transition-transform ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-ink transition-opacity ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-ink transition-transform ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </div>
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-slate-200 bg-white"
          >
            <div className="flex flex-col px-5 py-4 gap-3 text-sm font-medium text-ink">
              <Link href="/browse" onClick={() => setMenuOpen(false)}>Browse Services</Link>
              <Link href="/provider-setup" onClick={() => setMenuOpen(false)}>Become a Provider</Link>
              {status === 'authenticated' && role === 'customer' && (
                <Link href="/my-bookings" onClick={() => setMenuOpen(false)}>My Bookings</Link>
              )}
              {status === 'authenticated' && role === 'provider' && (
                <Link href="/provider-dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              {status === 'authenticated' && (session?.user as any)?.is_admin && (
  <Link href="/admin" className="hover:text-primary transition-colors">
    Admin
  </Link>
)}
              <div className="border-t border-slate-200 pt-3 mt-1">
                {session ? (
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="text-red-500"
                  >
                    Log Out
                  </button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Link href="/login" onClick={() => setMenuOpen(false)}>Log In</Link>
                    <Link
                      href="/signup"
                      onClick={() => setMenuOpen(false)}
                      className="px-5 py-2.5 rounded-full bg-primary text-white text-center font-semibold"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}