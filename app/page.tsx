'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { supabase, Place } from '@/lib/supabaseClient'
import FilterBar from '@/components/FilterBar'
import PlaceDetail from '@/components/PlaceDetail'
import AddPlaceForm from '@/components/AddPlaceForm'
import { CornerFrame, Emblem, ImmigrationStamp, AirmailMark } from '@/components/PassportChrome'
import { loadGooglePlaces } from '@/lib/loadGoogleMaps'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

function formatToday() {
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date())
    .toUpperCase()
}

export default function Home() {
  const today = formatToday()
  const [places, setPlaces] = useState<Place[]>([])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Place | null>(null)
  const [adding, setAdding] = useState(false)
  const [pendingLatLng, setPendingLatLng] = useState<{ lat: number; lng: number } | null>(null)
  const [pendingName, setPendingName] = useState('')

  const searchContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setPlaces((data as Place[]) ?? []))
  }, [])

  useEffect(() => {
    if (!adding) return

    let element: google.maps.places.PlaceAutocompleteElement | null = null
    let cancelled = false

    const listener = async (ev: google.maps.places.PlacePredictionSelectEvent) => {
      const place = ev.placePrediction.toPlace()
      await place.fetchFields({ fields: ['displayName', 'location'] })
      if (!place.location) return
      setPendingLatLng({ lat: place.location.lat(), lng: place.location.lng() })
      setPendingName(place.displayName ?? '')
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
  }, [adding])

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

  function startAdding() {
    setSelected(null)
    setAdding(true)
    setPendingLatLng(null)
    setPendingName('')
  }

  function cancelAdding() {
    setAdding(false)
    setPendingLatLng(null)
    setPendingName('')
  }

  function handleSaved(p: Place) {
    setPlaces((prev) => [p, ...prev])
    setAdding(false)
    setPendingLatLng(null)
    setPendingName('')
  }

  function handleUpdated(p: Place) {
    setPlaces((prev) => prev.map((x) => (x.id === p.id ? p : x)))
    setSelected(p)
  }

  return (
    <div className="app-shell">
      <div className="passport-book">
        <CornerFrame />

        <header className="book-header">
          <ImmigrationStamp date={today} />
          <AirmailMark />
          <Emblem />
          <h1 className="book-title">Foodie Passport</h1>
          <p className="book-subtitle">Singapore · {places.length} places collected</p>
        </header>

        <div className="toolbar">
          <div className="search-wrap">
            {adding ? (
              <div ref={searchContainerRef} />
            ) : (
              <>
                <span className="search-icon">&#128269;</span>
                <input placeholder="Search a place..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </>
            )}
          </div>
          <button className="btn-primary" onClick={startAdding}>
            + Add place
          </button>
        </div>

        <FilterBar
          active={activeCategory}
          onChange={setActiveCategory}
          favoritesOnly={favoritesOnly}
          onFavoritesToggle={() => setFavoritesOnly((v) => !v)}
        />

        <div className="map-frame">
          <CornerFrame />
          <div style={{ height: 380 }}>
            <MapView
              places={filtered}
              placingMode={adding}
              onPinClick={handlePinClick}
              onMapClick={handleMapClick}
              center={[1.3521, 103.8198]}
              pendingLocation={adding ? pendingLatLng : null}
            />
          </div>
        </div>

        {adding && (
          <AddPlaceForm
            pendingLatLng={pendingLatLng}
            name={pendingName}
            onCancel={cancelAdding}
            onSaved={handleSaved}
          />
        )}

        {selected && !adding && (
          <PlaceDetail place={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} />
        )}
      </div>
    </div>
  )
}
