'use client'

import { useState } from 'react'
import { supabase, Place } from '@/lib/supabaseClient'
import { CATEGORIES } from '@/lib/categories'

type Props = {
  pendingLatLng: { lat: number; lng: number } | null
  onCancel: () => void
  onSaved: (place: Place) => void
}

export default function AddPlaceForm({ pendingLatLng, onCancel, onSaved }: Props) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0].id)
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')
  const [foodPhoto, setFoodPhoto] = useState<File | null>(null)
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  async function uploadPhoto(file: File, prefix: string) {
    const path = `${prefix}-${Date.now()}-${file.name}`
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
          {pendingLatLng ? 'Pin placed — ready to save.' : 'Tap the map to drop a pin first.'}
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
