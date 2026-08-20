'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase, Place } from '@/lib/supabaseClient'
import { CATEGORIES } from '@/lib/categories'

type Props = {
  pendingLatLng: { lat: number; lng: number } | null
  onLocationFound: (lat: number, lng: number) => void
  onCancel: () => void
  onSaved: (place: Place) => void
}

type SearchResult = {
  display_name: string
  lat: string
  lon: string
}

export default function AddPlaceForm({ pendingLatLng, onLocationFound, onCancel, onSaved }: Props) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0].id)
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')
  const [foodPhoto, setFoodPhoto] = useState<File | null>(null)
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const skipNextSearch = useRef(false)

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false
      return
    }
    if (query.trim().length < 3) {
      setResults([])
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        )
        const data = await res.json()
        setResults(data as SearchResult[])
      } catch (err) {
        if ((err as Error).name !== 'AbortError') console.error(err)
      } finally {
        setSearching(false)
      }
    }, 400)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  function pickResult(r: SearchResult) {
    const lat = parseFloat(r.lat)
    const lng = parseFloat(r.lon)
    onLocationFound(lat, lng)
    if (!name.trim()) setName(r.display_name.split(',')[0])
    skipNextSearch.current = true
    setQuery(r.display_name)
    setResults([])
  }

  async function uploadPhoto(file: File, prefix: string) {
  const safeName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
  const path = `${prefix}-${Date.now()}-${safeName}`
  const { error } = await supabase.storage.from('photos').upload(path, file)
  if (error) throw error
  const { data } = supabase.storage.from('photos').getPublicUrl(path)
  return data.publicUrl
  }

  async function handleSave() {
    if (!name.trim() || !pendingLatLng) return
    setSaving(true)
    try {
      const foodUrl = foodPhoto ? await uploadPhoto(foodPhoto, 'food') : null
      const selfieUrl = selfiePhoto ? await uploadPhoto(selfiePhoto, 'selfie') : null

      const { data, error } = await supabase
        .from('places')
        .insert({
          name,
          category,
          lat: pendingLatLng.lat,
          lng: pendingLatLng.lng,
          rating,
          notes,
          food_photo_url: foodUrl,
          selfie_photo_url: selfieUrl,
        })
        .select()
        .single()

      if (error) throw error
      onSaved(data as Place)
    } catch (err) {
      alert('Could not save this place. Check your Supabase setup.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ background: '#f4f2ea', borderRadius: 12, padding: '16px 18px', marginTop: 10 }}>
      <p style={{ fontWeight: 600, margin: '0 0 10px' }}>Add a place</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ position: 'relative' }}>
          <input
            placeholder="Search for a place..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {(results.length > 0 || searching) && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: 8,
                marginTop: 4,
                zIndex: 1000,
                maxHeight: 180,
                overflowY: 'auto',
              }}
            >
              {searching && <div style={{ padding: '8px 10px', fontSize: 13, color: '#888' }}>Searching...</div>}
              {results.map((r, i) => (
                <div
                  key={i}
                  onClick={() => pickResult(r)}
                  style={{ padding: '8px 10px', fontSize: 13, cursor: 'pointer', borderTop: i > 0 ? '1px solid #f0f0f0' : 'none' }}
                >
                  {r.display_name}
                </div>
              ))}
            </div>
          )}
        </div>
        <input placeholder="Restaurant name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.label}
            </option>
          ))}
        </select>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} stars
              </option>
            ))}
          </select>
          <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <label style={{ fontSize: 13 }}>
          Selfie with the food
          <input type="file" accept="image/*" onChange={(e) => setSelfiePhoto(e.target.files?.[0] ?? null)} />
        </label>
        <label style={{ fontSize: 13 }}>
          Photo of the food
          <input type="file" accept="image/*" onChange={(e) => setFoodPhoto(e.target.files?.[0] ?? null)} />
        </label>

        <p style={{ fontSize: 12, color: '#888', margin: 0 }}>
          {pendingLatLng ? 'Pin placed — ready to save.' : 'Search above, or tap the map to drop a pin.'}
        </p>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleSave} disabled={saving || !pendingLatLng || !name.trim()} style={{ flex: 1 }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}
