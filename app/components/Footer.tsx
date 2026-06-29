import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-2 sm:grid-cols-4 gap-8">
        <div>
          <h4 className="font-semibold text-ink text-sm mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/" className="hover:text-primary">About</Link></li>
            <li><Link href="/" className="hover:text-primary">Careers</Link></li>
            <li><Link href="/" className="hover:text-primary">Blog</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-ink text-sm mb-3">Services</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/browse" className="hover:text-primary">Browse Services</Link></li>
            <li><Link href="/provider-setup" className="hover:text-primary">Become a Provider</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-ink text-sm mb-3">Support</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/" className="hover:text-primary">Help Center</Link></li>
            <li><Link href="/" className="hover:text-primary">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-ink text-sm mb-3">Follow Us</h4>
          <div className="flex gap-3 text-muted">
            <span>𝕏</span>
            <span>in</span>
            <span>ig</span>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-muted">
        © 2026 Fixora. All rights reserved.
      </div>
    </footer>
  )
}