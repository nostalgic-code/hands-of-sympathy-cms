'use client'
import { useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'

/** Convert a stored path like /FAIR1.jpg → preview URL via Flask */
function previewUrl(path: string) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_BASE}/public${path}`
}

type Topic    = { id: number; num: string; tag: string; title: string; desc: string }
type Workshop = { id: number; name: string; location: string; description: string; images: string[]; videos: string[]; status: string }

// ── Image gallery editor ─────────────────────────────────────────────────────
function ImageGallery({
  images,
  onChange,
}: {
  images: string[]
  onChange: (imgs: string[]) => void
}) {
  const [uploading, setUploading] = useState<number | 'new' | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const replaceIdx = useRef<number | null>(null)

  async function handleFiles(files: FileList | null, idx: number | 'new') {
    if (!files || files.length === 0) return
    setUploading(idx)
    try {
      const results = await Promise.all(
        Array.from(files).map(f => api.uploadFile(f))
      )
      if (idx === 'new') {
        onChange([...images, ...results.map(r => r.path)])
      } else {
        const next = [...images]
        next[idx as number] = results[0].path
        onChange(next)
      }
    } catch (err: any) {
      alert(err.message || 'Upload failed')
    } finally {
      setUploading(null)
      replaceIdx.current = null
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function triggerUpload(idx: number | 'new') {
    replaceIdx.current = typeof idx === 'number' ? idx : null
    if (fileRef.current) {
      fileRef.current.multiple = idx === 'new'
      fileRef.current.accept = 'image/*'
      fileRef.current.click()
    }
  }

  function removeImage(idx: number) {
    onChange(images.filter((_, i) => i !== idx))
  }

  return (
    <div>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileRef}
        style={{ display: 'none' }}
        onChange={e => {
          const idx = replaceIdx.current !== null ? replaceIdx.current : 'new'
          handleFiles(e.target.files, idx)
        }}
      />

      {/* Image grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 10 }}>
        {images.map((src, i) => (
          <div
            key={i}
            style={{ position: 'relative', aspectRatio: '4/3', background: '#f3f4f6', borderRadius: 8, overflow: 'hidden' }}
          >
            {/* Actual image */}
            <img
              src={previewUrl(src)}
              alt={`Image ${i + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }}
            />

            {/* Hover overlay */}
            <div
              className="img-edit-overlay"
              style={{
                position: 'absolute', inset: 0,
                background: 'rgba(90,16,37,0.75)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
                opacity: 0, transition: 'opacity 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
            >
              <button
                onClick={() => triggerUpload(i)}
                disabled={uploading !== null}
                style={{
                  background: 'rgba(245,237,227,0.9)', color: '#5a1025',
                  border: 'none', borderRadius: 5, padding: '5px 14px',
                  fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                {uploading === i ? 'Uploading…' : '⬆ Replace'}
              </button>
              <button
                onClick={() => removeImage(i)}
                style={{
                  background: 'transparent', color: 'rgba(245,237,227,0.7)',
                  border: '1px solid rgba(245,237,227,0.3)', borderRadius: 5, padding: '4px 12px',
                  fontSize: '0.68rem', cursor: 'pointer',
                }}
              >✕ Remove</button>
            </div>

            {/* Upload spinner */}
            {uploading === i && (
              <div style={{
                position: 'absolute', inset: 0, background: 'rgba(90,16,37,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <div className="spinner" style={{ borderTopColor: '#f5ede3' }} />
              </div>
            )}

            {/* Image number badge */}
            <div style={{
              position: 'absolute', bottom: 6, left: 8,
              fontSize: '0.6rem', color: 'rgba(245,237,227,0.7)',
              letterSpacing: '0.1em', pointerEvents: 'none',
            }}>#{i + 1}</div>
          </div>
        ))}

        {/* Add new image tile */}
        <button
          onClick={() => triggerUpload('new')}
          disabled={uploading !== null}
          style={{
            aspectRatio: '4/3', border: '2px dashed #e5e7eb', borderRadius: 8,
            background: uploading === 'new' ? '#f9fafb' : 'white',
            cursor: 'pointer', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'border-color 0.2s, background 0.2s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--claret)'; (e.currentTarget as HTMLButtonElement).style.background = '#fdf8f8' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLButtonElement).style.background = 'white' }}
        >
          {uploading === 'new' ? (
            <div className="spinner" />
          ) : (
            <>
              <span style={{ fontSize: '1.4rem', color: '#9ca3af' }}>+</span>
              <span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Upload Images</span>
            </>
          )}
        </button>
      </div>

      <p style={{ fontSize: '0.68rem', color: '#9ca3af', marginTop: 4 }}>
        Hover an image to replace or remove it. Click + to upload new images (multiple allowed).
      </p>
    </div>
  )
}

// ── Video list editor ────────────────────────────────────────────────────────
function VideoEditor({ videos, onChange }: { videos: string[]; onChange: (v: string[]) => void }) {
  const [uploading, setUploading] = useState(false)
  const [urlDraft, setUrlDraft]   = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function uploadVideo(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const results = await Promise.all(Array.from(files).map(f => api.uploadFile(f)))
      onChange([...videos, ...results.map(r => r.path)])
    } catch (err: any) { alert(err.message) }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  function addUrl() {
    const v = urlDraft.trim()
    if (v) { onChange([...videos, v]); setUrlDraft('') }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input type="file" ref={fileRef} style={{ display: 'none' }} accept="video/*" multiple
        onChange={e => uploadVideo(e.target.files)} />

      {videos.map((v, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#f9fafb', borderRadius: 6, padding: '8px 12px' }}>
          <span style={{ fontSize: '0.8rem', color: '#374151', flex: 1, wordBreak: 'break-all' }}>▶ {v}</span>
          <button
            onClick={() => onChange(videos.filter((_, ii) => ii !== i))}
            style={{ background: 'none', border: '1px solid #fca5a5', borderRadius: 4, padding: '3px 8px', color: '#dc2626', cursor: 'pointer', fontSize: '0.7rem', flexShrink: 0 }}
          >Remove</button>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={urlDraft}
          onChange={e => setUrlDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addUrl() } }}
          placeholder="Paste a URL or file path (e.g. /workshop.mp4)"
          style={{ flex: 1, border: '1.5px solid #e5e7eb', borderRadius: 6, padding: '7px 10px', fontSize: '0.82rem', outline: 'none' }}
        />
        <button className="btn-ghost" style={{ padding: '6px 12px', flexShrink: 0 }} onClick={addUrl}>Add URL</button>
        <button
          className="btn-ghost"
          style={{ padding: '6px 12px', flexShrink: 0 }}
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? '…' : '⬆ Upload'}
        </button>
      </div>
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function WorkshopsPage() {
  const [tab, setTab]               = useState<'page' | 'venues'>('page')
  const [pageData, setPageData]     = useState<any>(null)
  const [workshops, setWorkshops]   = useState<Workshop[]>([])
  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [toast, setToast]           = useState('')
  const [expanded, setExpanded]     = useState<number | null>(null)
  const [editingWs, setEditingWs]   = useState<Workshop | null>(null)
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null)

  useEffect(() => {
    Promise.all([api.getWorkshopPage(), api.getWorkshops()])
      .then(([pg, ws]) => { setPageData(pg); setWorkshops(ws as Workshop[]) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  function showToast(msg: string) {
    setToast(msg); setTimeout(() => setToast(''), 3200)
  }

  function updatePageField(key: string, val: any) {
    setPageData((p: any) => ({ ...p, [key]: val }))
  }

  // hero image upload
  const heroFileRef = useRef<HTMLInputElement>(null)
  const [heroUploading, setHeroUploading] = useState(false)
  async function uploadHeroImage(files: FileList | null) {
    if (!files?.[0]) return
    setHeroUploading(true)
    try {
      const res = await api.uploadFile(files[0])
      updatePageField('hero_image', res.path)
      showToast('Hero image updated ✓')
    } catch (err: any) { showToast(err.message) }
    finally { setHeroUploading(false); if (heroFileRef.current) heroFileRef.current.value = '' }
  }

  async function savePage() {
    setSaving(true)
    try { await api.updateWorkshopPage(pageData); showToast('Page content saved ✓') }
    catch (err: any) { showToast(err.message) }
    finally { setSaving(false) }
  }

  function updateTopic(updated: Topic) {
    setPageData((p: any) => ({ ...p, topics: p.topics.map((t: Topic) => t.id === updated.id ? updated : t) }))
    setEditingTopic(null)
  }

  async function saveVenue(ws: Workshop) {
    setSaving(true)
    try {
      const updated = await api.updateWorkshop(ws.id, ws) as Workshop
      setWorkshops(prev => prev.map(w => w.id === ws.id ? updated : w))
      setEditingWs(null)
      showToast('Venue saved ✓')
    } catch (err: any) { showToast(err.message) }
    finally { setSaving(false) }
  }

  async function addVenue() {
    setSaving(true)
    try {
      const created = await api.createWorkshop({ name: 'New Venue', location: '', description: '', images: [], videos: [], status: 'draft' }) as Workshop
      setWorkshops(prev => [...prev, created])
      setEditingWs(created)
    } catch (err: any) { showToast(err.message) }
    finally { setSaving(false) }
  }

  async function deleteVenue(id: number) {
    if (!confirm('Delete this venue permanently?')) return
    try {
      await api.deleteWorkshop(id)
      setWorkshops(prev => prev.filter(w => w.id !== id))
      showToast('Venue deleted')
    } catch (err: any) { showToast(err.message) }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af', paddingTop: 40 }}>
      <div className="spinner" /> Loading…
    </div>
  )

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Workshops</h1>
        <p className="page-sub">Edit every section of the Workshops page — text, images, and videos</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #f3f4f6', marginBottom: 28 }}>
        {(['page', 'venues'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '10px 22px', fontSize: '0.83rem', fontWeight: 500,
            background: 'none', border: 'none', cursor: 'pointer',
            color: tab === t ? 'var(--claret)' : '#9ca3af',
            borderBottom: tab === t ? '2px solid var(--claret)' : '2px solid transparent',
            marginBottom: -2, transition: 'all 0.15s',
          }}>
            {t === 'page' ? 'Page Content' : 'Venues & Media'}
          </button>
        ))}
      </div>

      {/* ═══ TAB: PAGE CONTENT ════════════════════════════════════════════ */}
      {tab === 'page' && pageData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 780 }}>

          {/* HERO */}
          <div className="card">
            <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 16, color: '#374151' }}>Hero Section</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Section Tag</label>
                <input value={pageData.hero_tag} onChange={e => updatePageField('hero_tag', e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field">
                  <label>Heading Line 1</label>
                  <input value={pageData.hero_heading_1} onChange={e => updatePageField('hero_heading_1', e.target.value)} />
                </div>
                <div className="field">
                  <label>Heading Line 2 (italic · claret)</label>
                  <input value={pageData.hero_heading_2} onChange={e => updatePageField('hero_heading_2', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Subtitle paragraph</label>
                <textarea value={pageData.hero_subtitle} onChange={e => updatePageField('hero_subtitle', e.target.value)} />
              </div>

              {/* Hero image visual editor */}
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 500, color: '#6b7280', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>Hero Image</div>
                <input type="file" ref={heroFileRef} accept="image/*" style={{ display: 'none' }}
                  onChange={e => uploadHeroImage(e.target.files)} />
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative', width: 200, height: 140, borderRadius: 8, overflow: 'hidden', background: '#f3f4f6', flexShrink: 0 }}>
                    {pageData.hero_image && (
                      <img src={previewUrl(pageData.hero_image)} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                    {heroUploading && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(90,16,37,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="spinner" style={{ borderTopColor: '#f5ede3' }} />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>File path</label>
                      <input value={pageData.hero_image} onChange={e => updatePageField('hero_image', e.target.value)} placeholder="/image1.png" />
                    </div>
                    <button className="btn-primary" style={{ alignSelf: 'flex-start', padding: '7px 16px' }}
                      onClick={() => heroFileRef.current?.click()} disabled={heroUploading}>
                      {heroUploading ? 'Uploading…' : '⬆ Upload New Image'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TOPICS */}
          <div className="card">
            <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 16, color: '#374151' }}>Topics Section</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field">
                  <label>Heading Line 1</label>
                  <input value={pageData.topics_heading_1} onChange={e => updatePageField('topics_heading_1', e.target.value)} />
                </div>
                <div className="field">
                  <label>Heading Line 2 (italic · claret)</label>
                  <input value={pageData.topics_heading_2} onChange={e => updatePageField('topics_heading_2', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Section subtitle</label>
                <textarea value={pageData.topics_subtitle} onChange={e => updatePageField('topics_subtitle', e.target.value)} />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 500, color: '#6b7280', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 10 }}>Topic Cards</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {pageData.topics?.map((t: Topic) => (
                    <div key={t.id} className="card-sm" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '0.68rem', color: 'var(--claret)', fontWeight: 600 }}>{t.num} — {t.tag}</span>
                        <div style={{ fontSize: '0.85rem', fontWeight: 500, marginTop: 2 }}>{t.title}</div>
                        <div style={{ fontSize: '0.74rem', color: '#9ca3af', marginTop: 2 }}>{t.desc.slice(0, 90)}…</div>
                      </div>
                      <button className="btn-ghost" style={{ flexShrink: 0 }} onClick={() => setEditingTopic({ ...t })}>Edit</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* VIDEO */}
          <div className="card">
            <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 16, color: '#374151' }}>Video Section</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field">
                  <label>Heading Line 1</label>
                  <input value={pageData.video_heading_1} onChange={e => updatePageField('video_heading_1', e.target.value)} />
                </div>
                <div className="field">
                  <label>Heading Line 2 (italic · claret)</label>
                  <input value={pageData.video_heading_2} onChange={e => updatePageField('video_heading_2', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Video file path (e.g. /workshop.mp4) or URL</label>
                <input value={pageData.video_path} onChange={e => updatePageField('video_path', e.target.value)} />
              </div>
              <div className="field">
                <label>Caption below video</label>
                <textarea value={pageData.video_caption} onChange={e => updatePageField('video_caption', e.target.value)} />
              </div>
            </div>
          </div>

          {/* PAST EVENTS HEADINGS */}
          <div className="card">
            <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 16, color: '#374151' }}>Past Events Section</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field">
                  <label>Heading Line 1</label>
                  <input value={pageData.venues_heading_1} onChange={e => updatePageField('venues_heading_1', e.target.value)} />
                </div>
                <div className="field">
                  <label>Heading Line 2 (italic · claret)</label>
                  <input value={pageData.venues_heading_2} onChange={e => updatePageField('venues_heading_2', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Section subtitle</label>
                <textarea value={pageData.venues_subtitle} onChange={e => updatePageField('venues_subtitle', e.target.value)} />
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="card">
            <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 16, color: '#374151' }}>CTA Banner (claret section at bottom)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Large quote text</label>
                <textarea value={pageData.cta_quote} onChange={e => updatePageField('cta_quote', e.target.value)} />
              </div>
              <div className="field">
                <label>Body paragraph</label>
                <textarea value={pageData.cta_body} onChange={e => updatePageField('cta_body', e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: 24 }}>
            <button className="btn-primary" style={{ padding: '11px 28px' }} onClick={savePage} disabled={saving}>
              {saving ? 'Saving…' : 'Save All Page Content'}
            </button>
          </div>
        </div>
      )}

      {/* ═══ TAB: VENUES & MEDIA ══════════════════════════════════════════ */}
      {tab === 'venues' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn-primary" onClick={addVenue}>+ Add Venue</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {workshops.map(ws => (
              <div key={ws.id} className="card" style={{ padding: 0 }}>
                {/* Header row */}
                <div
                  style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', gap: 12 }}
                  onClick={() => setExpanded(expanded === ws.id ? null : ws.id)}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{ws.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: 2 }}>
                      {ws.location} &nbsp;·&nbsp; {ws.images.length} image{ws.images.length !== 1 ? 's' : ''}
                      &nbsp;·&nbsp; {ws.videos.length} video{ws.videos.length !== 1 ? 's' : ''}
                      &nbsp;·&nbsp;
                      <span style={{ color: ws.status === 'published' ? '#10b981' : '#f59e0b', fontWeight: 500 }}>{ws.status}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button className="btn-ghost" onClick={e => { e.stopPropagation(); setEditingWs({ ...ws }) }}>Edit</button>
                    <button className="btn-danger" onClick={e => { e.stopPropagation(); deleteVenue(ws.id) }}>Delete</button>
                    <span style={{ color: '#d1d5db', fontSize: '0.75rem' }}>{expanded === ws.id ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded image preview panel */}
                {expanded === ws.id && (
                  <div style={{ borderTop: '1px solid #f3f4f6', padding: '18px 20px', background: '#fafafa' }}>
                    {ws.description && (
                      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: 16, lineHeight: 1.7 }}>{ws.description}</p>
                    )}

                    {/* Image thumbnails */}
                    {ws.images.length > 0 ? (
                      <>
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                          Gallery — {ws.images.length} image{ws.images.length !== 1 ? 's' : ''}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                          {ws.images.map((src, i) => (
                            <div key={i} style={{ aspectRatio: '4/3', borderRadius: 6, overflow: 'hidden', background: '#e5e7eb', position: 'relative' }}>
                              <img
                                src={previewUrl(src)}
                                alt={`${ws.name} — ${i + 1}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3' }}
                              />
                              <div style={{
                                position: 'absolute', bottom: 4, left: 5,
                                fontSize: '0.55rem', color: 'rgba(255,255,255,0.7)',
                              }}>#{i + 1}</div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p style={{ fontSize: '0.8rem', color: '#d1d5db' }}>No images yet — click Edit to add some.</p>
                    )}

                    {ws.videos.length > 0 && (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Videos</div>
                        {ws.videos.map((v, i) => (
                          <div key={i} style={{ fontSize: '0.8rem', color: '#6b7280', padding: '3px 0' }}>▶ {v}</div>
                        ))}
                      </div>
                    )}

                    <button className="btn-primary" style={{ marginTop: 16, padding: '8px 20px' }}
                      onClick={() => setEditingWs({ ...ws })}>
                      Edit Images &amp; Content
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ TOPIC EDIT MODAL ════════════════════════════════════════════ */}
      {editingTopic && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditingTopic(null) }}>
          <div className="modal">
            <div className="modal-title">Edit Topic Card</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 12 }}>
                <div className="field">
                  <label>Number</label>
                  <input value={editingTopic.num} onChange={e => setEditingTopic({ ...editingTopic, num: e.target.value })} />
                </div>
                <div className="field">
                  <label>Tag label</label>
                  <input value={editingTopic.tag} onChange={e => setEditingTopic({ ...editingTopic, tag: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Title</label>
                <input value={editingTopic.title} onChange={e => setEditingTopic({ ...editingTopic, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea value={editingTopic.desc} onChange={e => setEditingTopic({ ...editingTopic, desc: e.target.value })} style={{ minHeight: 110 }} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn-ghost" onClick={() => setEditingTopic(null)}>Cancel</button>
                <button className="btn-primary" onClick={() => updateTopic(editingTopic)}>Save Topic</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ VENUE EDIT MODAL ════════════════════════════════════════════ */}
      {editingWs && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditingWs(null) }}>
          <div className="modal" style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid #f3f4f6' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>{editingWs.name || 'Edit Venue'}</h3>
              <button onClick={() => setEditingWs(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '1.1rem' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Basic details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="field">
                  <label>Venue Name</label>
                  <input value={editingWs.name} onChange={e => setEditingWs({ ...editingWs, name: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="field">
                    <label>Location</label>
                    <input value={editingWs.location} onChange={e => setEditingWs({ ...editingWs, location: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Status</label>
                    <select value={editingWs.status} onChange={e => setEditingWs({ ...editingWs, status: e.target.value })}>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea value={editingWs.description} onChange={e => setEditingWs({ ...editingWs, description: e.target.value })} style={{ minHeight: 90 }} />
                </div>
              </div>

              {/* Image gallery */}
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 500, color: '#6b7280', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 10 }}>
                  Gallery Images ({editingWs.images.length})
                </div>
                <ImageGallery
                  images={editingWs.images}
                  onChange={imgs => setEditingWs({ ...editingWs, images: imgs })}
                />
              </div>

              {/* Videos */}
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 500, color: '#6b7280', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 10 }}>
                  Videos ({editingWs.videos.length})
                </div>
                <VideoEditor
                  videos={editingWs.videos}
                  onChange={vids => setEditingWs({ ...editingWs, videos: vids })}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 6, borderTop: '1px solid #f3f4f6' }}>
                <button className="btn-ghost" onClick={() => setEditingWs(null)}>Cancel</button>
                <button className="btn-primary" style={{ padding: '10px 24px' }} onClick={() => saveVenue(editingWs)} disabled={saving}>
                  {saving ? 'Saving…' : 'Save Venue'}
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
          fontSize: '0.82rem', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 300,
        }}>{toast}</div>
      )}
    </>
  )
}
