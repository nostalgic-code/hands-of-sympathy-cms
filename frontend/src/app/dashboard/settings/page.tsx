'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function SettingsPage() {
  const [stats, setStats]   = useState<any[]>([])
  const [editing, setEditing] = useState<any | null>(null)
  const [saving, setSaving]   = useState(false)
  const [toast, setToast]     = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  async function save() {
    if (!editing) return
    setSaving(true)
    try {
      await api.updateStat(editing.id, { label: editing.label, value: editing.value })
      setStats(prev => prev.map(s => s.id === editing.id ? { ...s, ...editing } : s))
      setEditing(null)
      showToast('Stat updated ✓')
    } catch (err: any) {
      showToast(err.message || 'Save failed')
    } finally {
      setSaving(false)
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
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Manage the stats and numbers displayed on the homepage</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {stats.map(st => (
          <div key={st.id} className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="stat-num">{st.value}</div>
            <div className="stat-label">{st.label}</div>
            <button
              className="btn-ghost"
              style={{ marginTop: 12, alignSelf: 'flex-start' }}
              onClick={() => setEditing({ ...st })}
            >Edit</button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditing(null) }}>
          <div className="modal">
            <div className="modal-title">Edit Stat</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label>Value (e.g. 500+)</label>
                <input value={editing.value} onChange={e => setEditing({ ...editing, value: e.target.value })} />
              </div>
              <div className="field">
                <label>Label</label>
                <input value={editing.label} onChange={e => setEditing({ ...editing, label: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                <button className="btn-primary" onClick={save} disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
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
