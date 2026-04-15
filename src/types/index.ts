export interface Release {
  id: string
  title: string
  artist: string
  release_date: string
  cover_url: string | null
  audio_url: string | null // <--  link al file dentro al bucket 'tracks'
  spotify_url: string | null
  youtube_url: string | null
  apple_music_url: string | null
  deezer_url: string | null
  amazon_url: string | null
  soundcloud_url: string | null
  created_at: string
}
