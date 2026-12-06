'use client'

import { useState } from 'react'
import { Place } from '@/lib/supabaseClient'
import { categoryInfo } from '@/lib/categories'

type Props = {
  places: Place[]
  onSelect: (p: Place) => void
  openId: string | null
  renderOpen: (p: Place) => React.ReactNode
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

// visited_date is a plain YYYY-MM-DD; split it rather than going through Date
// so the stamp never shifts a day across time zones.
function stampParts(date: string) {
  const [y, m, d] = date.split('-')
  return { day: d, month: MONTHS[Number(m) - 1] ?? '', year: y }
}

function sortKey(p: Place & { created_at?: string }) {
  return `${p.visited_date ?? ''} ${p.created_at ?? ''}`
}

export default function EntryList({ places, onSelect, openId, renderOpen }: Props) {
  const [newestFirst, setNewestFirst] = useState(true)

  const sorted = [...places].sort((a, b) => {
    const cmp = sortKey(a).localeCompare(sortKey(b))
    return newestFirst ? -cmp : cmp
  })

  return (
    <section className="entries">
      <div className="entries-header">
        <h2 className="entries-title">Travel Log</h2>
        <div className="entries-sort" role="group" aria-label="Sort entries">
          <button
            className={`sort-tab ${newestFirst ? 'sort-tab-active' : ''}`}
            onClick={() => setNewestFirst(true)}
            aria-pressed={newestFirst}
          >
            Newest first
          </button>
          <button
            className={`sort-tab ${!newestFirst ? 'sort-tab-active' : ''}`}
            onClick={() => setNewestFirst(false)}
            aria-pressed={!newestFirst}
          >
            Oldest first
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="entries-empty">No entries stamped yet.</p>
      ) : (
        <ol className="entries-list">
          {sorted.map((p, i) => {
            const cat = categoryInfo(p.category)
            const { day, month, year } = stampParts(p.visited_date)
            const thumb = p.photo_urls?.[0] ?? p.food_photo_url ?? p.selfie_photo_url
            const tilt = ((i * 7) % 9) - 4 // small, steady variety in stamp angle
            return (
              <li key={p.id} className={p.id === openId ? 'entry-open' : undefined}>
                <button className="entry" onClick={() => onSelect(p)} aria-expanded={p.id === openId}>
                  <span
                    className="entry-stamp"
                    style={{ color: cat.color, transform: `rotate(${tilt}deg)` }}
                    aria-hidden
                  >
                    <span className="entry-stamp-day">{day}</span>
                    <span className="entry-stamp-month">{month}</span>
                    <span className="entry-stamp-year">{year}</span>
                  </span>

                  <span className="entry-body">
                    <span className="entry-name">
                      {p.name}
                      {p.is_favorite && <span className="entry-fav" aria-label="Favorite"> ❤️</span>}
                    </span>
                    <span className="entry-meta">
                      {cat.emoji} {cat.label}
                      <span className="entry-dot">·</span>
                      <span className="entry-stars" aria-label={`${p.rating} out of 5`}>
                        {'★'.repeat(p.rating)}
                        <span className="entry-stars-empty">{'★'.repeat(5 - p.rating)}</span>
                      </span>
                    </span>
                  </span>

                  {thumb && (
                    <span className="entry-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumb} alt="" loading="lazy" />
                    </span>
                  )}
                </button>
                {p.id === openId && <div className="entry-detail">{renderOpen(p)}</div>}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
