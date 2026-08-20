'use client'

import { CATEGORIES } from '@/lib/categories'

type Props = {
  active: string | null
  onChange: (id: string | null) => void
  favoritesOnly: boolean
  onFavoritesToggle: () => void
}

export default function FilterBar({ active, onChange, favoritesOnly, onFavoritesToggle }: Props) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '4px 0 14px' }}>
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          className={`pill ${active === c.id ? 'pill-active' : ''}`}
          onClick={() => onChange(active === c.id ? null : c.id)}
        >
          {c.emoji} {c.label}
        </button>
      ))}
      <button className={`pill ${favoritesOnly ? 'pill-active' : ''}`} onClick={onFavoritesToggle}>
        ❤️ Favorites
      </button>
    </div>
  )
}
