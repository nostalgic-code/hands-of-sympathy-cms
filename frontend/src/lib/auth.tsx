'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { api } from './api'

interface AuthCtx { token: string | null; login: (u: string, p: string) => Promise<void>; logout: () => void }
const Ctx = createContext<AuthCtx>({ token: null, login: async () => {}, logout: () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const t = localStorage.getItem('hos_token')
    if (t) setToken(t)
  }, [])

  async function login(username: string, password: string) {
    const res = await api.login(username, password)
    localStorage.setItem('hos_token', res.token)
    setToken(res.token)
    router.push('/dashboard')
  }

  function logout() {
    localStorage.removeItem('hos_token')
    setToken(null)
    router.push('/login')
  }

  return <Ctx.Provider value={{ token, login, logout }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
