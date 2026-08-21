import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Place = {
  id: string
  name: string
  category: 'ramen' | 'cafe' | 'japanese' | 'korean'
  lat: number
  lng: number
  rating: number
  notes: string
  visited_date: string
  is_favorite: boolean
  food_photo_url: string | null
  selfie_photo_url: string | null
  photo_urls: string[] | null
}
