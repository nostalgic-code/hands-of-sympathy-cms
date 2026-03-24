'use client'
import { useState, FormEvent } from 'react'
import { useAuth } from '@/lib/auth'

export default function LoginPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #5a1025 0%, #7f1734 60%, #9b2e4f 100%)',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: 'rgba(245,237,227,0.15)',
            border: '2px solid rgba(245,237,227,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
            fontSize: '1.4rem',
          }}>✦</div>
          <h1 style={{ color: '#f5ede3', fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>
            Hands of Sympathy
          </h1>
          <p style={{ color: 'rgba(245,237,227,0.55)', fontSize: '0.8rem', marginTop: 4 }}>
            Content Management System
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'white', borderRadius: 14, padding: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1a1a1a', marginBottom: 22 }}>
            Sign in to continue
          </h2>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5',
              borderRadius: 6, padding: '10px 14px',
              fontSize: '0.82rem', color: '#dc2626', marginBottom: 18,
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                autoFocus
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ marginTop: 4, width: '100%', padding: '11px', fontSize: '0.88rem' }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(245,237,227,0.35)', fontSize: '0.72rem', marginTop: 20 }}>
          Anlusi Labs — CMS v1.0
        </p>
      </div>
    </div>
  )
}
