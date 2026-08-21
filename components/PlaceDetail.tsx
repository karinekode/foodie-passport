'use client'

import { useState } from 'react'
import { Place, supabase } from '@/lib/supabaseClient'
import { categoryInfo } from '@/lib/categories'
import { TrashIcon, VisitedStamp } from '@/components/PassportChrome'
import PhotoCarousel from '@/components/PhotoCarousel'
import { uploadPhoto } from '@/lib/uploadPhoto'

type Props = {
  place: Place
  onClose: () => void
  onUpdated: (place: Place) => void
  onDeleted: (id: string) => void
}

export default function PlaceDetail({ place, onClose, onUpdated, onDeleted }: Props) {
  const info = categoryInfo(place.category)
  const [uploading, setUploading] = useState(false)
  const images = [
    ...(place.selfie_photo_url ? [place.selfie_photo_url] : []),
    ...(place.food_photo_url ? [place.food_photo_url] : []),
    ...(place.photo_urls ?? []),
  ]

  async function toggleFavorite() {
    const { data, error } = await supabase
      .from('places')
      .update({ is_favorite: !place.is_favorite })
      .eq('id', place.id)
      .select()
      .single()
    if (!error && data) onUpdated(data as Place)
  }

  async function handleDelete() {
    if (!confirm(`Delete "${place.name}"? This can't be undone.`)) return
    const { data, error } = await supabase.from('places').delete().eq('id', place.id).select()
    if (error || !data || data.length === 0) {
      alert('Could not delete this place. Check your Supabase delete policy.')
      console.error(error ?? 'delete affected 0 rows — likely missing a delete RLS policy')
      return
    }
    onDeleted(place.id)
  }

  async function applyPhotoUpdate(updates: Partial<Pick<Place, 'selfie_photo_url' | 'food_photo_url' | 'photo_urls'>>) {
    const { data, error } = await supabase.from('places').update(updates).eq('id', place.id).select().single()
    if (error || !data) {
      alert('Could not update photos.')
      console.error(error)
      return
    }
    onUpdated(data as Place)
  }

  async function handleAddPhotos(files: FileList) {
    setUploading(true)
    try {
      const urls = await Promise.all(Array.from(files).map(uploadPhoto))
      await applyPhotoUpdate({ photo_urls: [...(place.photo_urls ?? []), ...urls] })
    } catch (err) {
      alert('Could not upload photo.')
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  async function handleRemovePhoto(index: number) {
    if (!confirm('Remove this photo?')) return
    let i = index
    if (place.selfie_photo_url) {
      if (i === 0) return applyPhotoUpdate({ selfie_photo_url: null })
      i--
    }
    if (place.food_photo_url) {
      if (i === 0) return applyPhotoUpdate({ food_photo_url: null })
      i--
    }
    const nextUrls = [...(place.photo_urls ?? [])]
    nextUrls.splice(i, 1)
    return applyPhotoUpdate({ photo_urls: nextUrls })
  }

  return (
    <div className="detail-spread">
      <div className="page">
        <div className="detail-header">
          <div>
            <p className="detail-title">
              {info.emoji} {place.name}
            </p>
            <p className="detail-meta">
              {'★'.repeat(place.rating)}
              {'☆'.repeat(5 - place.rating)} · visited {place.visited_date}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 2 }}>
            <button className="btn-close" onClick={handleDelete} aria-label="Delete place">
              <TrashIcon />
            </button>
            <button className="btn-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        <p className="detail-notes">{place.notes}</p>

        <button className={`pill ${place.is_favorite ? 'pill-active' : ''}`} onClick={toggleFavorite}>
          {place.is_favorite ? '♥ Favorited' : '♡ Favorite'}
        </button>
      </div>

      <div className="page page-right">
        <PhotoCarousel
          images={images}
          resetKey={place.id}
          onAddFiles={handleAddPhotos}
          onRemove={handleRemovePhoto}
          uploading={uploading}
        />
        <VisitedStamp label="SINGAPORE" date={place.visited_date} />
      </div>
    </div>
  )
}
