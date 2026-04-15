<script setup lang="ts">
import { ref } from 'vue'
import { useReleaseStore } from '@/stores/useReleaseStore'
import { supabase } from '@/lib/supabase'

const releaseStore = useReleaseStore()

const isUploading = ref(false)
const uploadSuccess = ref(false)

const newRelease = ref({
  title: '',
  artist: 'Zhuang Fangyi',
  release_date: '',
  spotify_url: '',
  apple_music_url: '',
  amazon_url: '',
  youtube_url: '',
  soundcloud_url: '',
})

const coverFile = ref<File | null>(null)
const audioFile = ref<File | null>(null)

const handleCoverChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files?.length) coverFile.value = target.files[0]
}

const handleAudioChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files?.length) audioFile.value = target.files[0]
}

const generateFileName = (file: File) => {
  const ext = file.name.split('.').pop()
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`
}

const handleSubmitRelease = async () => {
  isUploading.value = true
  uploadSuccess.value = false

  try {
    let coverUrl = null
    let audioUrl = null

    if (coverFile.value) {
      const fileName = generateFileName(coverFile.value)
      const { error } = await supabase.storage.from('covers').upload(fileName, coverFile.value)
      if (error) throw error
      coverUrl = fileName
    }

    if (audioFile.value) {
      const fileName = generateFileName(audioFile.value)
      const { error } = await supabase.storage.from('tracks').upload(fileName, audioFile.value)
      if (error) throw error
      audioUrl = fileName
    }

    const { error: dbError } = await supabase.from('releases').insert({
      title: newRelease.value.title,
      artist: newRelease.value.artist,
      release_date: newRelease.value.release_date,
      spotify_url: newRelease.value.spotify_url || null,
      apple_music_url: newRelease.value.apple_music_url || null,
      amazon_url: newRelease.value.amazon_url || null,
      youtube_url: newRelease.value.youtube_url || null,
      soundcloud_url: newRelease.value.soundcloud_url || null,
      cover_url: coverUrl,
      audio_url: audioUrl
    })

    if (dbError) throw dbError

    uploadSuccess.value = true
    newRelease.value.title = ''
    newRelease.value.release_date = ''
    coverFile.value = null
    audioFile.value = null

    await releaseStore.fetchReleases()

  } catch (error) {
    console.error("Errore durante l'upload:", error)
    alert("C'è stato un problema durante il salvataggio. Controlla la console.")
  } finally {
    isUploading.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <div v-if="uploadSuccess" class="bg-jade/20 border border-jade text-jade px-6 py-4 rounded text-center">
      🎉 Release pubblicata con successo!
    </div>

    <form @submit.prevent="handleSubmitRelease" class="bg-white/5 border border-white/10 p-8 rounded-xl shadow-2xl space-y-6">
      <h2 class="text-xl text-gold font-semibold uppercase tracking-widest border-b border-white/10 pb-2">Nuova Release</h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm text-muted mb-1">Titolo Brano *</label>
          <input v-model="newRelease.title" type="text" required class="form-input" />
        </div>
        <div>
          <label class="block text-sm text-muted mb-1">Artista *</label>
          <input v-model="newRelease.artist" type="text" required class="form-input" />
        </div>
      </div>

      <div>
        <label class="block text-sm text-muted mb-1">Data di Uscita *</label>
        <input v-model="newRelease.release_date" type="date" required class="form-input" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 border-y border-white/10 py-6 my-6">
        <div>
          <label class="block text-sm text-muted mb-1">Immagine Copertina (.webp, .avif)</label>
          <input type="file" accept="image/*" @change="handleCoverChange" class="form-file" />
        </div>
        <div>
          <label class="block text-sm text-muted mb-1">Traccia Audio (.mp3, .wav)</label>
          <input type="file" accept="audio/*" @change="handleAudioChange" class="form-file" />
        </div>
      </div>

      <div class="space-y-4">
        <h3 class="text-sm text-muted uppercase tracking-widest">Link Piattaforme (Opzionali)</h3>
        <input v-model="newRelease.spotify_url" type="url" placeholder="URL Spotify" class="form-input" />
        <input v-model="newRelease.apple_music_url" type="url" placeholder="URL Apple Music" class="form-input" />
        <input v-model="newRelease.amazon_url" type="url" placeholder="URL Amazon" class="form-input" />
        <input v-model="newRelease.soundcloud_url" type="url" placeholder="URL SoundCloud" class="form-input" />
      </div>

      <button
          type="submit"
          :disabled="isUploading"
          class="w-full bg-jade text-bg py-4 rounded font-bold text-lg hover:bg-gold transition-colors mt-8 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <span v-if="isUploading" class="w-5 h-5 border-2 border-bg border-t-transparent rounded-full animate-spin"></span>
        {{ isUploading ? 'Caricamento in corso...' : 'Pubblica Release' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.form-input {
  @apply w-full bg-black/50 border border-white/20 rounded px-4 py-2 text-white focus:outline-none focus:border-jade transition-colors;
}
.form-file {
  @apply w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-jade file:text-bg hover:file:bg-gold file:transition-colors;
}
</style>