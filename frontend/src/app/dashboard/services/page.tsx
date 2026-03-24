'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([])
  const [editing, setEditing]   = useState<any | null>(null)
  const [saving, setSaving]     = useState(false)
  const [toast, setToast]       = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.getServices()
      .then(setServices)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  function openEdit(s: any) {
    setEditing({ ...s })
  }

  async function save() {
    if (!editing) return
    setSaving(true)
    try {
      const updated = await api.updateService(editing.id, {
        title: editing.title,
        description: editing.description,
        icon: editing.icon,
      })
      setServices(prev => prev.map(s => s.id === editing.id ? { ...s, ...editing } : s))
      setEditing(null)
      showToast('Service updated ✓')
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
        <h1 className="page-title">Services</h1>
        <p className="page-sub">Edit the therapy services displayed on the website</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {services.map(s => (
          <div key={s.id} className="card" style={{ position: 'relative' }}>
            <div style={{ fontSize: '1.6rem', marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1a1a1a', marginBottom: 6 }}>{s.title}</div>
            <p style={{ fontSize: '0.82rem', color: '#6b7280', lineHeight: 1.6, marginBottom: 16 }}>{s.description}</p>
            <button className="btn-ghost" onClick={() => openEdit(s)}>Edit</button>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditing(null) }}>
          <div className="modal">
            <div className="modal-title">Edit Service</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label>Icon (emoji)</label>
                <input value={editing.icon} onChange={e => setEditing({ ...editing, icon: e.target.value })} />
              </div>
              <div className="field">
                <label>Title</label>
                <input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  value={editing.description}
                  onChange={e => setEditing({ ...editing, description: e.target.value })}
                  style={{ minHeight: 120 }}
                />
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

      {/* Toast */}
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
