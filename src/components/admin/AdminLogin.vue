<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/useAuthStore'

const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loginError = ref('')

const handleLogin = async () => {
  loginError.value = ''
  try {
    await authStore.signIn(email.value, password.value)
  } catch (error: any) {
    loginError.value = error.message || 'Errore durante il login'
  }
}
</script>

<template>
  <div class="bg-white/5 border border-white/10 p-8 rounded-xl shadow-2xl">
    <h2 class="text-xl text-white mb-6">Accesso Riservato</h2>
    <form @submit.prevent="handleLogin" class="space-y-4">
      <div>
        <label class="block text-sm text-muted mb-1">Email</label>
        <input v-model="email" type="email" required class="form-input" />
      </div>
      <div>
        <label class="block text-sm text-muted mb-1">Password</label>
        <input v-model="password" type="password" required class="form-input" />
      </div>
      <p v-if="loginError" class="text-red-400 text-sm">{{ loginError }}</p>
      <button type="submit" class="w-full bg-jade text-bg py-3 rounded font-bold hover:bg-gold transition-colors mt-4">
        Accedi
      </button>
    </form>
  </div>
</template>

<style scoped>
.form-input {
  @apply w-full bg-black/50 border border-white/20 rounded px-4 py-2 text-white focus:outline-none focus:border-jade transition-colors;
}
</style>