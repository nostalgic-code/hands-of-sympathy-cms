'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function AboutPage() {
  const [data, setData]     = useState<any>(null)
  const [form, setForm]     = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getAbout()
      .then(d => { setData(d); setForm({ ...d }) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  async function save() {
    setSaving(true)
    try {
      await api.updateAbout(form)
      setData({ ...form })
      showToast('About section updated ✓')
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

  if (!form) return null

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">About</h1>
        <p className="page-sub">Edit Felix's bio, credentials, and qualifications shown on the site</p>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="field">
            <label>Therapist Name</label>
            <input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Title / Role</label>
            <input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Short Bio (displayed on homepage)</label>
            <textarea
              value={form.bio || ''}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              style={{ minHeight: 140 }}
            />
          </div>
          <div className="field">
            <label>Full Bio (displayed on about page)</label>
            <textarea
              value={form.full_bio || ''}
              onChange={e => setForm({ ...form, full_bio: e.target.value })}
              style={{ minHeight: 200 }}
            />
          </div>
          <div className="field">
            <label>Credentials (one per line)</label>
            <textarea
              value={Array.isArray(form.credentials) ? form.credentials.join('\n') : (form.credentials || '')}
              onChange={e => setForm({ ...form, credentials: e.target.value.split('\n') })}
              style={{ minHeight: 100 }}
              placeholder="BABCP Accredited CBT Therapist&#10;MSc Psychology..."
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
            <button className="btn-ghost" onClick={() => setForm({ ...data })}>Reset</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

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
