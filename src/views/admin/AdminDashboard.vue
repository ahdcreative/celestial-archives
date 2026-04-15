<script setup lang="ts">
import { useAuthStore } from '@/stores/useAuthStore'
import AdminLogin from '@/components/admin/AdminLogin.vue'
import AdminReleaseForm from '@/components/admin/AdminReleaseForm.vue'

const authStore = useAuthStore()
</script>

<template>
  <div class="container mx-auto px-4 py-16 max-w-3xl">

    <div class="mb-12 border-b border-white/10 pb-6 flex justify-between items-center">
      <h1 class="text-3xl font-bold text-jade">Pannello Amministratore</h1>

      <button
          v-if="authStore.isAdmin"
          @click="authStore.signOut()"
          class="text-sm text-muted hover:text-white transition-colors"
      >
        Esci
      </button>
    </div>

    <AdminLogin v-if="!authStore.isAdmin" />
    <AdminReleaseForm v-else />

  </div>
</template>