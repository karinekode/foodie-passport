'use client'

import { Place, supabase } from '@/lib/supabaseClient'
import { categoryInfo } from '@/lib/categories'
import { CameraIcon, ClocheIcon, TrashIcon, VisitedStamp } from '@/components/PassportChrome'

type Props = {
  place: Place
  onClose: () => void
  onUpdated: (place: Place) => void
  onDeleted: (id: string) => void
}

export default function PlaceDetail({ place, onClose, onUpdated, onDeleted }: Props) {
  const info = categoryInfo(place.category)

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
        <div className="photo-frame">
          {place.selfie_photo_url ? (
            <img src={place.selfie_photo_url} alt="us" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div className="photo-placeholder">
              <CameraIcon />
              <span>Our photo</span>
            </div>
          )}
        </div>
        <div className="photo-frame">
          {place.food_photo_url ? (
            <img src={place.food_photo_url} alt="food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div className="photo-placeholder">
              <ClocheIcon />
              <span>The food</span>
            </div>
          )}
        </div>
        <VisitedStamp label="SINGAPORE" date={place.visited_date} />
      </div>
    </div>
  )
}
