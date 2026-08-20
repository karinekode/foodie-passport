'use client'

import { useEffect, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { supabase, Place } from '@/lib/supabaseClient'
import FilterBar from '@/components/FilterBar'
import PlaceDetail from '@/components/PlaceDetail'
import AddPlaceForm from '@/components/AddPlaceForm'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

export default function Home() {
  const [places, setPlaces] = useState<Place[]>([])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Place | null>(null)
  const [adding, setAdding] = useState(false)
  const [pendingLatLng, setPendingLatLng] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setPlaces((data as Place[]) ?? []))
  }, [])

  const filtered = places
    .filter((p) => (activeCategory ? p.category === activeCategory : true))
    .filter((p) => (favoritesOnly ? p.is_favorite : true))
    .filter((p) => (search ? p.name.toLowerCase().includes(search.toLowerCase()) : true))

  const handlePinClick = useCallback((p: Place) => {
    setAdding(false)
    setSelected(p)
  }, [])

  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      if (adding) setPendingLatLng({ lat, lng })
    },
    [adding]
  )

  const handleLocationFound = useCallback((lat: number, lng: number) => {
    setPendingLatLng({ lat, lng })
  }, [])

  function startAdding() {
    setSelected(null)
    setAdding(true)
    setPendingLatLng(null)
  }

  function cancelAdding() {
    setAdding(false)
    setPendingLatLng(null)
  }

  function handleSaved(p: Place) {
    setPlaces((prev) => [p, ...prev])
    setAdding(false)
    setPendingLatLng(null)
  }

  function handleUpdated(p: Place) {
    setPlaces((prev) => prev.map((x) => (x.id === p.id ? p : x)))
    setSelected(p)
  }

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '16px' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
        <input
          placeholder="Search a place..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <button onClick={startAdding}>+ Add place</button>
      </div>

      <FilterBar
        active={activeCategory}
        onChange={setActiveCategory}
        favoritesOnly={favoritesOnly}
        onFavoritesToggle={() => setFavoritesOnly((v) => !v)}
      />

      <div style={{ height: 380, borderRadius: 12, overflow: 'hidden', border: '1px solid #eee' }}>
        <MapView
          places={filtered}
          placingMode={adding}
          onPinClick={handlePinClick}
          onMapClick={handleMapClick}
          center={[1.3521, 103.8198]}
          pendingLocation={adding ? pendingLatLng : null}
        />
      </div>

      {adding && (
        <AddPlaceForm
          pendingLatLng={pendingLatLng}
          onLocationFound={handleLocationFound}
          onCancel={cancelAdding}
          onSaved={handleSaved}
        />
      )}

      {selected && !adding && (
        <PlaceDetail place={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} />
      )}
    </main>
  )
}
