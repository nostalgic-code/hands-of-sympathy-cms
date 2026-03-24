'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (token === null) {
      // Give a tick for the hydration check
      const t = setTimeout(() => {
        if (!localStorage.getItem('hos_token')) router.replace('/login')
      }, 50)
      return () => clearTimeout(t)
    }
  }, [token, router])

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main className="main-content" style={{ padding: '32px', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  )
}
