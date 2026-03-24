'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

const STATUSES = ['pending', 'contacted', 'closed']

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [filter, setFilter]           = useState('all')
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState<any | null>(null)
  const [toast, setToast]             = useState('')

  useEffect(() => {
    api.getSubmissions()
      .then(setSubmissions)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? submissions : submissions.filter(s => s.status === filter)

  async function updateStatus(id: number, status: string) {
    try {
      await api.updateSubStatus(id, status)
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status } : s))
      if (selected?.id === id) setSelected((prev: any) => ({ ...prev, status }))
      showToast('Status updated ✓')
    } catch (err: any) {
      showToast(err.message || 'Failed to update')
    }
  }

  async function deleteSubmission(id: number) {
    if (!confirm('Delete this submission? This cannot be undone.')) return
    try {
      await api.deleteSubmission(id)
      setSubmissions(prev => prev.filter(s => s.id !== id))
      if (selected?.id === id) setSelected(null)
      showToast('Submission deleted')
    } catch (err: any) {
      showToast(err.message || 'Failed to delete')
    }
  }

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af', paddingTop: 40 }}>
      <div className="spinner" /> Loading…
    </div>
  )

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 className="page-title">Submissions</h1>
            <p className="page-sub">Client enquiries from the contact form</p>
          </div>
          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['all', ...STATUSES].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '6px 14px', borderRadius: 100, fontSize: '0.75rem', fontWeight: 500,
                  border: '1.5px solid', cursor: 'pointer', transition: 'all 0.15s',
                  background: filter === f ? 'var(--claret)' : 'white',
                  color: filter === f ? 'white' : '#6b7280',
                  borderColor: filter === f ? 'var(--claret)' : '#e5e7eb',
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                {' '}
                <span style={{ opacity: 0.7 }}>
                  ({f === 'all' ? submissions.length : submissions.filter(s => s.status === f).length})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: '0.83rem', padding: '40px 0' }}>
            No submissions
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Service</th>
                <th>Message</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(sub => (
                <tr key={sub.id} style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 500 }} onClick={() => setSelected(sub)}>{sub.name}</td>
                  <td onClick={() => setSelected(sub)}>
                    <a href={`mailto:${sub.email}`} style={{ color: 'var(--claret)', textDecoration: 'none' }}
                      onClick={e => e.stopPropagation()}>{sub.email}</a>
                  </td>
                  <td onClick={() => setSelected(sub)}>{sub.service || '—'}</td>
                  <td onClick={() => setSelected(sub)} style={{ maxWidth: 200 }}>
                    <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {sub.message}
                    </span>
                  </td>
                  <td>
                    <select
                      value={sub.status}
                      onChange={e => updateStatus(sub.id, e.target.value)}
                      onClick={e => e.stopPropagation()}
                      style={{
                        border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 8px',
                        fontSize: '0.75rem', cursor: 'pointer', background: 'white', outline: 'none',
                      }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ color: '#9ca3af' }} onClick={() => setSelected(sub)}>
                    {sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString('en-GB') : '—'}
                  </td>
                  <td>
                    <button className="btn-danger" onClick={e => { e.stopPropagation(); deleteSubmission(sub.id) }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid #f3f4f6' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Submission Detail</h3>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '1.2rem' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Name</div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{selected.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Email</div>
                  <a href={`mailto:${selected.email}`} style={{ fontSize: '0.88rem', color: 'var(--claret)', textDecoration: 'none' }}>{selected.email}</a>
                </div>
                {selected.phone && (
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Phone</div>
                    <a href={`tel:${selected.phone}`} style={{ fontSize: '0.88rem', color: 'var(--claret)', textDecoration: 'none' }}>{selected.phone}</a>
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Service</div>
                  <div style={{ fontSize: '0.88rem' }}>{selected.service || '—'}</div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Message</div>
                <div style={{ background: '#f9fafb', borderRadius: 8, padding: '12px 14px', fontSize: '0.85rem', lineHeight: 1.7, color: '#374151' }}>
                  {selected.message}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Status:</span>
                  <select
                    value={selected.status}
                    onChange={e => updateStatus(selected.id, e.target.value)}
                    style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '5px 10px', fontSize: '0.8rem', cursor: 'pointer', outline: 'none' }}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <button className="btn-danger" onClick={() => deleteSubmission(selected.id)}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, background: '#1a1a1a',
          color: 'white', padding: '10px 18px', borderRadius: 8,
          fontSize: '0.82rem', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 200,
        }}>{toast}</div>
      )}
    </>
  )
}
