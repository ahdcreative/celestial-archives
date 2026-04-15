import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getStorageUrl } from '@/lib/supabase'
import type { Release } from '@/types'

export const usePlayerStore = defineStore('player', () => {
  // --- STATO REATTIVO (Per l'Interfaccia Utente) ---
  const currentRelease = ref<Release | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)

  // Limite massimo di ascolto (Preview)
  const PREVIEW_LIMIT = 30

  // --- STATO INTERNO (Non reattivo per massime performance) ---
  let audio: HTMLAudioElement | null = null

  // --- AZIONI ---

  const play = () => {
    if (audio) {
      audio.play()
      isPlaying.value = true
    }
  }

  const pause = () => {
    if (audio) {
      audio.pause()
      isPlaying.value = false
    }
  }

  const togglePlay = (release: Release) => {
    // Se non c'è il file audio caricato, ignoriamo il click
    if (!release.audio_url) return

    // Se l'utente ha cliccato su una canzone DIVERSA da quella in riproduzione
    if (currentRelease.value?.id !== release.id) {
      // 1. Fermiamo e resettiamo la vecchia traccia (se esiste)
      if (audio) {
        audio.pause()
        audio.src = ''
      }

      // 2. Impostiamo la nuova traccia
      currentRelease.value = release

      // Se l'URL inizia con http lo usiamo diretto, altrimenti usiamo il bucket
      const trackUrl = release.audio_url.startsWith('http')
        ? release.audio_url
        : getStorageUrl('tracks', release.audio_url)

      audio = new Audio(trackUrl)

      // 3. Evento: Quando i metadati sono caricati
      audio.addEventListener('loadedmetadata', () => {
        // La durata totale nell'UI sarà il minimo tra la durata reale e il limite di 30s
        duration.value = Math.min(audio!.duration, PREVIEW_LIMIT)
      })

      // 4. Evento: Aggiornamento del tempo e BLOCCO 30 SECONDI
      audio.addEventListener('timeupdate', () => {
        currentTime.value = audio!.currentTime

        // 🛑 LA MAGIA: Se superiamo i 30 secondi, fermiamo tutto!
        if (currentTime.value >= PREVIEW_LIMIT) {
          pause()
          currentTime.value = 0
          if (audio) audio.currentTime = 0
          // Qui in futuro potremmo lanciare un "toast" che dice: "Ascolta il brano completo su Spotify!"
        }
      })

      // 5. Evento: Fine naturale del brano (se dura meno di 30s)
      audio.addEventListener('ended', () => {
        isPlaying.value = false
        currentTime.value = 0
      })
    }

    // Infine, gestiamo il Play/Pause effettivo
    if (isPlaying.value) {
      pause()
    } else {
      play()
    }
  }

  const seek = (time: number) => {
    // Permettiamo di scorrere la barra del tempo solo entro i 30 secondi
    if (audio && time <= PREVIEW_LIMIT) {
      audio.currentTime = time
      currentTime.value = time
    }
  }

  return {
    currentRelease,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    play,
    pause,
    seek,
  }
})
