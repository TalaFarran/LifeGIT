import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Profile } from '../domain/types'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { fetchCurrentProfile, type AppMode, updateUserProfile } from '../services/dataService'

const MODE_STORAGE_KEY = 'life_git_active_mode'

interface AuthContextValue {
  mode: AppMode | null
  user: Profile | null
  loading: boolean
  isSupabaseConfigured: boolean
  enterDemoMode: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (params: {
    email: string
    password: string
    displayName: string
    avatarEmoji: string
    avatarColor: string
  }) => Promise<{ needsEmailConfirm: boolean }>
  signOut: () => Promise<void>
  saveProfile: (
    patch: Partial<Pick<Profile, 'display_name' | 'avatar_emoji' | 'avatar_color'>>,
  ) => Promise<Profile>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode | null>(null)
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadSupabaseProfile = useCallback(async (userId: string) => {
    try {
      const profile = await fetchCurrentProfile('supabase', userId)
      setMode('supabase')
      setUser(profile)
    } catch {
      // Fallback if profile row hasn't finished creating yet
      await new Promise((r) => setTimeout(r, 350))
      const profile = await fetchCurrentProfile('supabase', userId)
      setMode('supabase')
      setUser(profile)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function init() {
      const savedMode = localStorage.getItem(MODE_STORAGE_KEY)
      if (savedMode === 'demo') {
        const profile = await fetchCurrentProfile('demo', 'user-you')
        if (!active) return
        setMode('demo')
        setUser(profile)
        setLoading(false)
        return
      }

      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (!active) return
        if (session?.user) {
          await loadSupabaseProfile(session.user.id)
        }
      }

      if (active) setLoading(false)
    }

    void init()

    if (!supabase) {
      return () => {
        active = false
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (localStorage.getItem(MODE_STORAGE_KEY) === 'demo') return
      if (session?.user) {
        void loadSupabaseProfile(session.user.id).finally(() => {
          if (active) setLoading(false)
        })
      } else if (active) {
        setMode(null)
        setUser(null)
        setLoading(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadSupabaseProfile])

  const enterDemoMode = useCallback(async () => {
    localStorage.setItem(MODE_STORAGE_KEY, 'demo')
    const profile = await fetchCurrentProfile('demo', 'user-you')
    setMode('demo')
    setUser(profile)
  }, [])

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) throw new Error('Supabase is not configured yet. Try Demo Mode or add .env keys.')
      localStorage.removeItem(MODE_STORAGE_KEY)
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      if (data.user) {
        await loadSupabaseProfile(data.user.id)
      }
    },
    [loadSupabaseProfile],
  )

  const signUpWithEmail = useCallback(
    async (params: {
      email: string
      password: string
      displayName: string
      avatarEmoji: string
      avatarColor: string
    }) => {
      if (!supabase) throw new Error('Supabase is not configured yet. Try Demo Mode or add .env keys.')
      localStorage.removeItem(MODE_STORAGE_KEY)
      const { data, error } = await supabase.auth.signUp({
        email: params.email,
        password: params.password,
        options: {
          data: {
            display_name: params.displayName.trim(),
            avatar_emoji: params.avatarEmoji,
            avatar_color: params.avatarColor,
          },
        },
      })
      if (error) throw error
      if (data.session && data.user) {
        await loadSupabaseProfile(data.user.id)
        return { needsEmailConfirm: false }
      }
      return { needsEmailConfirm: true }
    },
    [loadSupabaseProfile],
  )

  const signOut = useCallback(async () => {
    localStorage.removeItem(MODE_STORAGE_KEY)
    if (mode === 'supabase' && supabase) {
      await supabase.auth.signOut()
    }
    setMode(null)
    setUser(null)
  }, [mode])

  const saveProfile = useCallback(
    async (patch: Partial<Pick<Profile, 'display_name' | 'avatar_emoji' | 'avatar_color'>>) => {
      if (!mode || !user) throw new Error('Not signed in')
      const updated = await updateUserProfile(mode, user.id, patch)
      setUser(updated)
      return updated
    },
    [mode, user],
  )

  const refreshProfile = useCallback(async () => {
    if (!mode || !user) return
    const fresh = await fetchCurrentProfile(mode, user.id)
    setUser(fresh)
  }, [mode, user])

  return (
    <AuthContext.Provider
      value={{
        mode,
        user,
        loading,
        isSupabaseConfigured,
        enterDemoMode,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        saveProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
