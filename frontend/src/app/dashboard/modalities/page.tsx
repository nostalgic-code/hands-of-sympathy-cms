'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function ModalitiesPage() {
  const [modalities, setModalities] = useState<any[]>([])
  const [editing, setEditing]       = useState<any | null>(null)
  const [saving, setSaving]         = useState(false)
  const [toast, setToast]           = useState('')
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    api.getModalities()
      .then(setModalities)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  async function save() {
    if (!editing) return
    setSaving(true)
    try {
      await api.updateModality(editing.id, {
        abbr: editing.abbr,
        full: editing.full,
        tag:  editing.tag,
        body: editing.body,
      })
      setModalities(prev => prev.map(m => m.id === editing.id ? { ...m, ...editing } : m))
      setEditing(null)
      showToast('Modality updated ✓')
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
        <h1 className="page-title">Modalities</h1>
        <p className="page-sub">Edit the therapy modalities (CBT, ACT, CFT) shown on the website</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 740 }}>
        {modalities.map(m => (
          <div key={m.id} className="card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{
                    background: 'var(--claret)', color: 'white',
                    fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px',
                    borderRadius: 4, letterSpacing: '0.05em',
                  }}>{m.abbr}</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1a1a1a' }}>{m.full}</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--claret)', marginBottom: 8, letterSpacing: '0.06em' }}>{m.tag}</div>
                <p style={{ fontSize: '0.82rem', color: '#6b7280', lineHeight: 1.7 }}>{m.body}</p>
              </div>
              <button className="btn-ghost" style={{ flexShrink: 0 }} onClick={() => setEditing({ ...m })}>Edit</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditing(null) }}>
          <div className="modal" style={{ maxWidth: 580 }}>
            <div className="modal-title">Edit Modality — {editing.abbr}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 12 }}>
                <div className="field">
                  <label>Abbreviation</label>
                  <input value={editing.abbr} onChange={e => setEditing({ ...editing, abbr: e.target.value })} />
                </div>
                <div className="field">
                  <label>Full Name</label>
                  <input value={editing.full} onChange={e => setEditing({ ...editing, full: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Tag line (e.g. Identify · Challenge · Change)</label>
                <input value={editing.tag} onChange={e => setEditing({ ...editing, tag: e.target.value })} />
              </div>
              <div className="field">
                <label>Body description</label>
                <textarea
                  value={editing.body}
                  onChange={e => setEditing({ ...editing, body: e.target.value })}
                  style={{ minHeight: 160 }}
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
