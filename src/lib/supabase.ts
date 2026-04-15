import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUBABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUBABASE_AnonKey

// Piccolo check di sicurezza
// Se dimentichiamo di inserire le variabili, veniamo avvisati immediatamente al posto di crashare.
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "⚠️ Attenzione: Mancano le variabili d'ambiente VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY nel file .env!",
  )
}

// Inizializziamo il tutto
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const getStorageUrl = (bucket: 'covers' | 'tracks', path: string | null) => {
  if (!path) return ''
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}
