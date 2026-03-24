'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function DashboardPage() {
  const [stats, setStats]             = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    Promise.all([api.getStats(), api.getSubmissions()])
      .then(([s, sub]) => { setStats(s); setSubmissions(sub) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const pending   = submissions.filter(s => s.status === 'pending').length
  const contacted = submissions.filter(s => s.status === 'contacted').length
  const recent    = submissions.slice(0, 5)

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af', paddingTop: 40 }}>
      <div className="spinner" /> Loading…
    </div>
  )

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Overview</h1>
        <p className="page-sub">Welcome back — here's what's happening today</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-num">{submissions.length}</div>
          <div className="stat-label">Total Submissions</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#f59e0b' }}>
          <div className="stat-num" style={{ color: '#f59e0b' }}>{pending}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#10b981' }}>
          <div className="stat-num" style={{ color: '#10b981' }}>{contacted}</div>
          <div className="stat-label">Contacted</div>
        </div>
        {stats.map(st => (
          <div key={st.id} className="stat-card">
            <div className="stat-num">{st.value}</div>
            <div className="stat-label">{st.label}</div>
          </div>
        ))}
      </div>

      {/* Recent submissions */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1a1a1a' }}>Recent Submissions</h2>
          <a href="/dashboard/submissions" style={{ fontSize: '0.78rem', color: 'var(--claret)', textDecoration: 'none' }}>View all →</a>
        </div>

        {recent.length === 0 ? (
          <p style={{ fontSize: '0.83rem', color: '#9ca3af', textAlign: 'center', padding: '20px 0' }}>No submissions yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Service</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(sub => (
                <tr key={sub.id}>
                  <td style={{ fontWeight: 500 }}>{sub.name}</td>
                  <td style={{ color: '#6b7280' }}>{sub.email}</td>
                  <td>{sub.service || '—'}</td>
                  <td>
                    <span className={`badge badge-${sub.status}`}>{sub.status}</span>
                  </td>
                  <td style={{ color: '#9ca3af' }}>
                    {sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString('en-GB') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
