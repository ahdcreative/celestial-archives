<script setup lang="ts">
import { computed } from 'vue'
import { getStorageUrl } from '@/lib/supabase'
import { usePlayerStore } from '@/stores/usePlayerStore'
import type { Release } from '@/types'

const props = defineProps<{
  release: Release
}>()

// Inizializziamo lo store del player
const playerStore = usePlayerStore()

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const coverSrc = computed(() => {
  if (!props.release.cover_url) return '/placeholder.jpg'
  if (props.release.cover_url.startsWith('http')) return props.release.cover_url
  return getStorageUrl('covers', props.release.cover_url)
})

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const formattedDate = computed(() => {
  const date = new Date(props.release.release_date)
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
})

// Capiamo se questa specifica release è quella attualmente in riproduzione
// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const isPlaying = computed(() => {
  return playerStore.currentRelease?.id === props.release.id && playerStore.isPlaying
})
</script>

<template>
  <div class="bg-bg border border-jade/20 rounded-xl overflow-hidden shadow-[0_0_15px_rgba(56,229,157,0.05)] transition-all duration-300 hover:shadow-[0_0_25px_rgba(212,175,55,0.15)] hover:border-gold/50 group">

    <div class="relative aspect-square overflow-hidden bg-black">
      <img
          :src="coverSrc"
          :alt="release.title"
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      <div
          v-if="release.audio_url"
          class="absolute inset-0 bg-bg/60 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm"
          :class="isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'"
      >
        <button
            @click="playerStore.togglePlay(release)"
            class="w-16 h-16 bg-jade text-bg rounded-full flex items-center justify-center hover:bg-gold hover:scale-110 transition-all duration-300 shadow-[0_0_20px_rgba(56,229,157,0.4)]"
        >
          <svg v-if="isPlaying" class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          <svg v-else class="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
    </div>

    <div class="p-6">
      <p class="text-gold text-sm font-semibold tracking-widest uppercase mb-2">{{ formattedDate }}</p>
      <h3 class="text-2xl font-bold text-white mb-1">{{ release.title }}</h3>
      <p class="text-muted mb-6">{{ release.artist }}</p>

      <div class="flex flex-wrap gap-2">
        <a v-if="release.spotify_url" :href="release.spotify_url" target="_blank" class="streaming-btn">Spotify</a>
        <a v-if="release.apple_music_url" :href="release.apple_music_url" target="_blank" class="streaming-btn">Apple</a>
        <a v-if="release.amazon_url" :href="release.amazon_url" target="_blank" class="streaming-btn">Amazon</a>
        <a v-if="release.youtube_url" :href="release.youtube_url" target="_blank" class="streaming-btn">YouTube</a>
        <a v-if="release.soundcloud_url" :href="release.soundcloud_url" target="_blank" class="streaming-btn">SoundCloud</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.streaming-btn {
  @apply px-3 py-1.5 border border-jade/30 text-jade text-xs uppercase tracking-wider rounded hover:bg-jade hover:text-bg hover:border-jade transition-colors duration-300;
}
</style>