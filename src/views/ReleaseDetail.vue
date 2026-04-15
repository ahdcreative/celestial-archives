<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useReleaseStore } from '@/stores/useReleaseStore'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { getStorageUrl } from '@/lib/supabase'

const route = useRoute()
const router = useRouter()
const releaseStore = useReleaseStore()
const playerStore = usePlayerStore()

const releaseId = route.params.id as string

// Peschiamo la release corretta dallo store
const release = computed(() => releaseStore.getReleaseById(releaseId))

// Se l'utente atterra direttamente su questo link, lo store potrebbe essere vuoto.
// In quel caso, forziamo il caricamento. Se la release non esiste (ID sbagliato), torniamo alla home.
onMounted(async () => {
  if (releaseStore.releases.length === 0) {
    await releaseStore.fetchReleases()
  }
  if (!release.value) {
    router.push('/')
  }
})

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const coverSrc = computed(() => {
  if (!release.value?.cover_url) return '/placeholder.jpg'
  if (release.value.cover_url.startsWith('http')) return release.value.cover_url
  return getStorageUrl('covers', release.value.cover_url)
})

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const formattedDate = computed(() => {
  if (!release.value) return ''
  const date = new Date(release.value.release_date)
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
})

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const isPlaying = computed(() => {
  return playerStore.currentRelease?.id === release.value?.id && playerStore.isPlaying
})
</script>

<template>
  <div v-if="release" class="container mx-auto px-4 py-16 max-w-5xl">

    <button @click="router.push('/')" class="text-jade hover:text-gold transition-colors mb-8 flex items-center gap-2 group">
      <svg class="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Torna alle Uscite
    </button>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">

      <div class="relative group">
        <div class="absolute -inset-4 bg-gradient-to-r from-jade/20 to-gold/20 blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 rounded-2xl"></div>
        <img
            :src="coverSrc"
            :alt="release.title"
            class="relative w-full aspect-square object-cover rounded-xl shadow-2xl border border-white/10"
        />
      </div>

      <div>
        <p class="text-gold tracking-widest uppercase font-semibold mb-3">{{ formattedDate }}</p>
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-2 leading-tight">{{ release.title }}</h1>
        <h2 class="text-xl text-muted mb-8">{{ release.artist }}</h2>

        <div class="flex items-center gap-6 mb-12">
          <button
              v-if="release.audio_url"
              @click="playerStore.togglePlay(release)"
              class="flex items-center gap-3 bg-jade text-bg px-8 py-4 rounded-full font-bold uppercase tracking-wider hover:bg-gold hover:scale-105 transition-all shadow-[0_0_30px_rgba(56,229,157,0.3)]"
          >
            <span v-if="isPlaying" class="flex items-center gap-2">
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              Pausa
            </span>
            <span v-else class="flex items-center gap-2">
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              Ascolta Preview
            </span>
          </button>
        </div>

        <div>
          <h3 class="text-sm text-white/50 uppercase tracking-widest mb-4">Disponibile su</h3>
          <div class="flex flex-wrap gap-3">
            <a v-if="release.spotify_url" :href="release.spotify_url" target="_blank" class="store-link">Spotify</a>
            <a v-if="release.apple_music_url" :href="release.apple_music_url" target="_blank" class="store-link">Apple Music</a>
            <a v-if="release.amazon_url" :href="release.amazon_url" target="_blank" class="store-link">Amazon</a>
            <a v-if="release.youtube_url" :href="release.youtube_url" target="_blank" class="store-link">YouTube</a>
            <a v-if="release.soundcloud_url" :href="release.soundcloud_url" target="_blank" class="store-link">SoundCloud</a>
          </div>
        </div>
      </div>

    </div>
  </div>

  <div v-else class="min-h-[60vh] flex items-center justify-center">
    <div class="w-12 h-12 border-4 border-jade/30 border-t-jade rounded-full animate-spin"></div>
  </div>
</template>

<style scoped>
.store-link {
  @apply px-5 py-2.5 bg-white/5 border border-white/10 text-white rounded hover:bg-jade hover:text-bg hover:border-jade transition-colors duration-300;
}
</style>