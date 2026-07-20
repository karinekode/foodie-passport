'use client'

import { Place, supabase } from '@/lib/supabaseClient'
import { categoryInfo } from '@/lib/categories'

type Props = {
  place: Place
  onClose: () => void
  onUpdated: (place: Place) => void
}

export default function PlaceDetail({ place, onClose, onUpdated }: Props) {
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

  return (
    <div
      style={{
        background: 'white',
        border: '1px solid #eee',
        borderRadius: 12,
        padding: '16px 18px',
        marginTop: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontWeight: 600, fontSize: 17, margin: 0 }}>
            {info.emoji} {place.name}
          </p>
          <p style={{ color: '#888', fontSize: 13, margin: '4px 0' }}>
            {'★'.repeat(place.rating)}
            {'☆'.repeat(5 - place.rating)} · visited {place.visited_date}
          </p>
        </div>
        <button onClick={onClose}>✕</button>
      </div>

      <div style={{ display: 'flex', gap: 8, margin: '10px 0' }}>
        <div style={{ flex: 1, height: 100, background: '#f4f2ea', borderRadius: 8, overflow: 'hidden' }}>
          {place.selfie_photo_url ? (
            <img src={place.selfie_photo_url} alt="us" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>
              no selfie yet
            </div>
          )}
        </div>
        <div style={{ flex: 1, height: 100, background: '#f4f2ea', borderRadius: 8, overflow: 'hidden' }}>
          {place.food_photo_url ? (
            <img src={place.food_photo_url} alt="food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>
              no food photo yet
            </div>
          )}
        </div>
      </div>

      <p style={{ fontSize: 14, margin: '0 0 10px' }}>{place.notes}</p>

      <button className={place.is_favorite ? 'active' : ''} onClick={toggleFavorite}>
        {place.is_favorite ? '❤️ Favorited' : '🤍 Favorite'}
      </button>
    </div>
  )
}
