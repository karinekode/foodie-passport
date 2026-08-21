'use client'

import { useState } from 'react'
import { supabase, Place } from '@/lib/supabaseClient'
import { CATEGORIES } from '@/lib/categories'

type Props = {
  pendingLatLng: { lat: number; lng: number } | null
  name: string
  onCancel: () => void
  onSaved: (place: Place) => void
}

export default function AddPlaceForm({ pendingLatLng, name, onCancel, onSaved }: Props) {
  const [category, setCategory] = useState<string>(CATEGORIES[0].id)
  const [rating, setRating] = useState(5)
  const [notes, setNotes] = useState('')
  const [photos, setPhotos] = useState<File[]>([])
  const [saving, setSaving] = useState(false)

  function addPhotos(files: FileList | null) {
    if (!files) return
    setPhotos((prev) => [...prev, ...Array.from(files)])
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  async function uploadPhoto(file: File) {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`
    const { error } = await supabase.storage.from('photos').upload(path, file)
    if (error) throw error
    const { data } = supabase.storage.from('photos').getPublicUrl(path)
    return data.publicUrl
  }

  async function handleSave() {
    if (!name.trim() || !pendingLatLng) return
    setSaving(true)
    try {
      const photoUrls = await Promise.all(photos.map(uploadPhoto))

      const { data, error } = await supabase
        .from('places')
        .insert({
          name,
          category,
          lat: pendingLatLng.lat,
          lng: pendingLatLng.lng,
          rating,
          notes,
          photo_urls: photoUrls,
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
          Photos
          <input type="file" accept="image/*" multiple onChange={(e) => addPhotos(e.target.files)} />
        </label>

        {photos.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {photos.map((file, i) => (
              <div key={i} style={{ position: 'relative', width: 56, height: 56 }}>
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }}
                />
                <button
                  onClick={() => removePhoto(i)}
                  aria-label="Remove photo"
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    width: 18,
                    height: 18,
                    padding: 0,
                    borderRadius: '50%',
                    fontSize: 11,
                    lineHeight: '16px',
                    background: 'var(--leather)',
                    color: 'var(--paper)',
                    border: 'none',
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: 12, color: 'var(--ink)', opacity: 0.6, margin: 0, fontStyle: 'italic' }}>
          {pendingLatLng
            ? name
              ? `${name} — pin placed, ready to save.`
              : 'Pin placed — pick a place from search above to name it.'
            : 'Search above, or tap the map to drop a pin.'}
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
