import { createI18n } from 'vue-i18n'
import { en } from './en'
import { it } from './it'

// Configurazione standard per Vue 3 (Composition API)
export const i18n = createI18n({
  legacy: false, // Disabilita la vecchia Options API
  locale: 'en', // Lingua di default
  fallbackLocale: 'en',
  messages: {
    en,
    it,
  },
})
