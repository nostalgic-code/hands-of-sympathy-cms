const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'

function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('hos_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

export const api = {
  // Auth
  login: (username: string, password: string) =>
    request<{ token: string; username: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  verify: () => request<{ valid: boolean }>('/api/auth/verify'),

  // Services
  getServices:   () => request<any[]>('/api/content/services'),
  updateService: (id: number, data: any) =>
    request(`/api/content/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Stats
  getStats:   () => request<any[]>('/api/content/stats'),
  updateStat: (id: number, data: any) =>
    request(`/api/content/stats/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // About
  getAbout:    () => request<any>('/api/content/about'),
  updateAbout: (data: any) =>
    request('/api/content/about', { method: 'PUT', body: JSON.stringify(data) }),

  // Modalities
  getModalities:  () => request<any[]>('/api/content/modalities'),
  updateModality: (id: number, data: any) =>
    request(`/api/content/modalities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Workshop page content (headings, topics, video, CTA)
  getWorkshopPage:    () => request<any>('/api/content/workshop-page'),
  updateWorkshopPage: (data: any) =>
    request('/api/content/workshop-page', { method: 'PUT', body: JSON.stringify(data) }),

  // Workshop venues
  getWorkshops:    () => request<any[]>('/api/content/workshops'),
  createWorkshop:  (data: any) =>
    request('/api/content/workshops', { method: 'POST', body: JSON.stringify(data) }),
  updateWorkshop:  (id: number, data: any) =>
    request(`/api/content/workshops/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteWorkshop:  (id: number) =>
    request(`/api/content/workshops/${id}`, { method: 'DELETE' }),

  // File upload
  uploadFile: async (file: File): Promise<{ path: string; filename: string; preview: string }> => {
    const token = getToken()
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch(`${BASE}/api/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }))
      throw new Error(err.error || 'Upload failed')
    }
    return res.json()
  },

  // Submissions
  getSubmissions:   () => request<any[]>('/api/submissions'),
  updateSubStatus:  (id: number, status: string) =>
    request(`/api/submissions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteSubmission: (id: number) =>
    request(`/api/submissions/${id}`, { method: 'DELETE' }),
}
