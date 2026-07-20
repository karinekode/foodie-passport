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
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          className={active === c.id ? 'active' : ''}
          onClick={() => onChange(active === c.id ? null : c.id)}
        >
          {c.emoji} {c.label}
        </button>
      ))}
      <button className={favoritesOnly ? 'active' : ''} onClick={onFavoritesToggle}>
        ❤️ Favorites
      </button>
    </div>
  )
}
