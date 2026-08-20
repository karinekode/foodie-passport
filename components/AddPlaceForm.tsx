'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase, Place } from '@/lib/supabaseClient'
import { CATEGORIES } from '@/lib/categories'
import { loadGooglePlaces } from '@/lib/loadGoogleMaps'

type Props = {
  pendingLatLng: { lat: number; lng: number } | null
  onLocationFound: (lat: number, lng: number) => void
  onCancel: () => void
  onSaved: (place: Place) => void
}

export default function AddPlaceForm({ pendingLatLng, onLocationFound, onCancel, onSaved }: Props) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0].id)
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')
  const [foodPhoto, setFoodPhoto] = useState<File | null>(null)
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const searchContainerRef = useRef<HTMLDivElement | null>(null)
  const nameRef = useRef(name)
  nameRef.current = name

  useEffect(() => {
    let element: google.maps.places.PlaceAutocompleteElement | null = null
    let cancelled = false

    const listener = async (ev: google.maps.places.PlacePredictionSelectEvent) => {
      const place = ev.placePrediction.toPlace()
      await place.fetchFields({ fields: ['displayName', 'location'] })
      if (!place.location) return
      onLocationFound(place.location.lat(), place.location.lng())
      if (!nameRef.current.trim() && place.displayName) setName(place.displayName)
    }

    loadGooglePlaces()
      .then((places) => {
        if (cancelled || !searchContainerRef.current) return
        element = new places.PlaceAutocompleteElement()
        searchContainerRef.current.appendChild(element)
        element.addEventListener('gmp-select', listener)
      })
      .catch((err) => console.error('Google Maps failed to load:', err))

    return () => {
      cancelled = true
      element?.removeEventListener('gmp-select', listener as unknown as EventListener)
      element?.remove()
    }
  }, [onLocationFound])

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
    <div className="card">
      <p className="card-title">Add a place</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div ref={searchContainerRef} />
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

        <p style={{ fontSize: 12, color: 'var(--ink)', opacity: 0.6, margin: 0, fontStyle: 'italic' }}>
          {pendingLatLng ? 'Pin placed — ready to save.' : 'Search above, or tap the map to drop a pin.'}
        </p>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-primary" onClick={handleSave} disabled={saving || !pendingLatLng || !name.trim()} style={{ flex: 1 }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}
