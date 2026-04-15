<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePlayerStore } from '@/stores/usePlayerStore'
import { getStorageUrl } from '@/lib/supabase'

const playerStore = usePlayerStore()
const { currentRelease, isPlaying, currentTime, duration } = storeToRefs(playerStore)

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const coverSrc = computed(() => {
  if (!currentRelease.value?.cover_url) return '/placeholder.jpg'
  if (currentRelease.value.cover_url.startsWith('http')) return currentRelease.value.cover_url
  return getStorageUrl('covers', currentRelease.value.cover_url)
})

// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const formatTime = (time: number) => {
  const min = Math.floor(time / 60)
  const sec = Math.floor(time % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

// Calcoliamo la percentuale di completamento (sempre basata sul limite dei 30s)
// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const progressPercent = computed(() => {
  if (!duration.value) return 0
  return (currentTime.value / duration.value) * 100
})

// Funzione per gestire il click sulla barra del tempo
// biome-ignore lint/correctness/noUnusedVariables: Utilizzato nel <template>
const handleSeek = (e: Event) => {
  const target = e.target as HTMLInputElement
  playerStore.seek(Number(target.value))
}
</script>

<template>
  <transition name="slide-up">
    <div
        v-if="currentRelease"
        class="fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-lg border-t border-jade/20 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]"
    >
      <div class="absolute top-[-1px] left-0 right-0 h-1 bg-white/10 cursor-pointer">
        <div class="h-full bg-jade transition-all duration-100 ease-linear" :style="{ width: `${progressPercent}%` }"></div>
        <input
            type="range"
            min="0"
            :max="duration"
            :value="currentTime"
            @input="handleSeek"
            class="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
      </div>

      <div class="container mx-auto px-4 h-20 flex items-center justify-between">

        <div class="flex items-center gap-4 w-1/3">
          <img :src="coverSrc" alt="Cover" class="w-12 h-12 rounded object-cover shadow-[0_0_10px_rgba(56,229,157,0.2)]" />
          <div class="truncate">
            <h4 class="text-white text-sm font-bold truncate">{{ currentRelease.title }}</h4>
            <p class="text-muted text-xs truncate">{{ currentRelease.artist }}</p>
          </div>
        </div>

        <div class="flex flex-col items-center justify-center w-1/3">
          <button
              @click="playerStore.togglePlay(currentRelease)"
              class="w-10 h-10 flex items-center justify-center text-bg bg-jade rounded-full hover:bg-gold hover:scale-105 transition-all"
          >
            <svg v-if="isPlaying" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            <svg v-else class="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </button>
        </div>

        <div class="flex items-center justify-end w-1/3 text-xs text-muted font-mono space-x-2">
          <span class="text-jade">{{ formatTime(currentTime) }}</span>
          <span>/</span>
          <span>{{ formatTime(duration) }}</span>
          <span class="ml-2 px-1.5 py-0.5 border border-gold/40 text-gold rounded text-[10px] uppercase tracking-wider hidden sm:block">
            30s Preview
          </span>
        </div>

      </div>
    </div>
  </transition>
</template>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>