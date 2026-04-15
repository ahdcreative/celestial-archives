<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import ReleaseCard from '@/components/ReleaseCard.vue'
import { useReleaseStore } from '@/stores/useReleaseStore'

const { t } = useI18n()
const releaseStore = useReleaseStore()

// Estraiamo lo stato reattivo dallo store
const { releases, isLoading } = storeToRefs(releaseStore)

// Appena la pagina si carica, chiediamo al database la nostra discografia
onMounted(() => {
  releaseStore.fetchReleases()
})
</script>

<template>
  <div class="container mx-auto px-4 py-16">
    <div class="text-center mb-16">
      <h1 class="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-jade to-gold mb-4">
        {{ t('brand') }}
      </h1>
      <p class="text-xl text-muted uppercase tracking-widest">
        {{ t('subtitle') }}
      </p>
    </div>

    <h2 class="text-3xl font-semibold text-white mb-8 border-b border-jade/20 pb-4">
      {{ t('releasesTitle') }}
    </h2>

    <div v-if="isLoading" class="flex justify-center py-20">
      <div class="w-12 h-12 border-4 border-jade/30 border-t-jade rounded-full animate-spin"></div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <ReleaseCard
          v-for="release in releases"
          :key="release.id"
          :release="release"
      />
    </div>
  </div>
</template>