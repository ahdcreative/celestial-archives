import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'
import type { Release } from '@/types'

export const useReleaseStore = defineStore('releases', {
  state: () => ({
    // Ora TypeScript sa perfettamente che qui dentro ci vanno le nostre Release con tutti gli URL!
    releases: [] as Release[],
    isLoading: false,
  }),

  getters: {
    // Un piccolo getter bonus che potrebbe esserci utile per pescare una release specifica tramite ID
    getReleaseById: (state) => {
      return (id: string) => state.releases.find((release) => release.id === id)
    },
  },

  actions: {
    async fetchReleases() {
      this.isLoading = true

      const { data, error } = await supabase
        .from('releases')
        .select('*')
        // Ordiniamo per data di uscita: i più recenti (o futuri) per primi
        .order('release_date', { ascending: false })

      if (error) {
        console.error('Errore nel caricamento dei singoli:', error)
      } else {
        // Il DB ci restituisce esattamente la struttura della nostra interfaccia Release
        this.releases = (data as Release[]) || []
      }

      this.isLoading = false
    },
  },
})
