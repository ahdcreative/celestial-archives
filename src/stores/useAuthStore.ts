import type { Session, User } from '@supabase/supabase-js'
import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    session: null as Session | null,
    isInitialized: false, // Utile per mostrare un loader mentre Supabase controlla la sessione
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
  },

  actions: {
    // 1. Inizializza l'ascoltatore di sessione (lo chiameremo poi in App.vue)
    async initialize() {
      // Recupera la sessione attuale all'avvio
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (!error && session) {
        this.session = session
        this.user = session.user
      }

      this.isInitialized = true

      // Mettiamoci in ascolto di futuri cambiamenti (login, logout, token refresh)
      supabase.auth.onAuthStateChange((_event, newSession) => {
        this.session = newSession
        this.user = newSession?.user || null
      })
    },

    // 2. Metodo per fare il login (Useremo Email e Password per te come Admin)
    async signIn(email: string, password: string) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error
      return data
    },

    // 3. Metodo per uscire
    async signOut() {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    },
  },
})
