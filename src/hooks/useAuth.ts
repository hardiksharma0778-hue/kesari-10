'use client'
import { useState, useEffect, createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'

interface User { id: string; name: string; email: string; role: string; avatar?: string }
interface AuthCtx { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<any>; logout: () => Promise<void>; refresh: () => Promise<void> }

export async function fetchUser(): Promise<User | null> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' })
    if (!res.ok) return null
    const { user } = await res.json()
    return user
  } catch { return null }
}
