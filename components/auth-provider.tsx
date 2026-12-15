"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from "firebase/auth"
import { auth, isFirebaseConfigured } from "@/lib/firebase/config"
import { COLLECTIONS, getDocument } from "@/lib/firebase/db"

export interface AdminUserProfile {
  id: string
  user_id: string
  email: string
  name: string | null
  role: "admin" | "pending" | string
  is_active: boolean
  created_at?: string
}

interface AuthContextValue {
  user: User | null
  adminProfile: AdminUserProfile | null
  loading: boolean
  configured: boolean
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  adminProfile: null,
  loading: true,
  configured: isFirebaseConfigured,
  signOut: async () => {},
  refreshProfile: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setAdminProfile(null)
      return
    }
    try {
      const profile = await getDocument<AdminUserProfile>(COLLECTIONS.ADMIN_USERS, currentUser.uid)
      setAdminProfile(profile)
    } catch (err) {
      console.error("Failed to fetch admin profile:", err)
      setAdminProfile(null)
    }
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser)
      await loadProfile(nextUser)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [loadProfile])

  const signOut = useCallback(async () => {
    if (auth) {
      await firebaseSignOut(auth)
    }
    setUser(null)
    setAdminProfile(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    await loadProfile(user)
  }, [loadProfile, user])

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        loading,
        configured: isFirebaseConfigured,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
