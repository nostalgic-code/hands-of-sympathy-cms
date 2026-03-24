'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth'

const NAV = [
  { href: '/dashboard',               label: 'Overview',    icon: '◈' },
  { href: '/dashboard/services',      label: 'Services',    icon: '✦' },
  { href: '/dashboard/modalities',    label: 'Modalities',  icon: '◐' },
  { href: '/dashboard/about',         label: 'About',       icon: '◉' },
  { href: '/dashboard/workshops',     label: 'Workshops',   icon: '◫' },
  { href: '/dashboard/submissions',   label: 'Submissions', icon: '✉' },
  { href: '/dashboard/settings',      label: 'Settings',    icon: '⚙' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(245,237,227,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'rgba(245,237,227,0.12)',
            border: '1.5px solid rgba(245,237,227,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', color: '#f5ede3',
          }}>✦</div>
          <div>
            <div style={{ color: '#f5ede3', fontSize: '0.85rem', fontWeight: 600, lineHeight: 1.2 }}>
              Hands of Sympathy
            </div>
            <div style={{ color: 'rgba(245,237,227,0.4)', fontSize: '0.68rem' }}>CMS Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 12px' }}>
        <div style={{ fontSize: '0.62rem', color: 'rgba(245,237,227,0.3)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '8px 10px 6px', marginBottom: 4 }}>
          Navigation
        </div>
        {NAV.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href} className={`nav-link${active ? ' active' : ''}`}>
              <span style={{ fontSize: '0.9rem', width: 18, textAlign: 'center' }}>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 12px', borderTop: '1px solid rgba(245,237,227,0.08)' }}>
        <button onClick={logout} className="nav-link" style={{ color: 'rgba(245,237,227,0.4)' }}>
          <span style={{ fontSize: '0.9rem', width: 18, textAlign: 'center' }}>→</span>
          Sign Out
        </button>
        <div style={{ padding: '10px 10px 0', fontSize: '0.65rem', color: 'rgba(245,237,227,0.2)' }}>
          Anlusi Labs v1.0
        </div>
      </div>
    </aside>
  )
}
