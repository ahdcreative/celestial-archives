import type { Session, User } from '@supabase/supabase-js'
import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    session: null as Session | null,
    isAdmin: false, // Il nostro nuovo stato reattivo
    isInitialized: false,
  }),

  actions: {
    async initialize() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session) {
        this.session = session
        this.user = session.user
        await this.fetchProfile(session.user.id) // Recuperiamo il flag is_admin
      }

      this.isInitialized = true

      supabase.auth.onAuthStateChange(async (_event, newSession) => {
        this.session = newSession
        this.user = newSession?.user || null
        if (newSession?.user) {
          await this.fetchProfile(newSession.user.id)
        } else {
          this.isAdmin = false
        }
      })
    },

    // Funzione interna per recuperare i metadati del profilo
    async fetchProfile(userId: string) {
      const { data, error } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', userId)
        .single()

      if (!error && data) {
        this.isAdmin = data.is_admin
      }
    },

    async signIn(email: string, password: string) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return data
    },

    async signOut() {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      this.isAdmin = false
    },
  },
})
