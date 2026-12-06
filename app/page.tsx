'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { supabase, Place } from '@/lib/supabaseClient'
import FilterBar from '@/components/FilterBar'
import PlaceDetail from '@/components/PlaceDetail'
import AddPlaceForm from '@/components/AddPlaceForm'
import EntryList from '@/components/EntryList'
import { CornerFrame, Emblem, ImmigrationStamp, AirmailMark } from '@/components/PassportChrome'
import { loadGooglePlaces } from '@/lib/loadGoogleMaps'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const STAMP_DATE = '18 AUG 2026'

export default function Home() {
  const [places, setPlaces] = useState<Place[]>([])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [selected, setSelected] = useState<Place | null>(null)
  // Where the open entry was picked: from the list it opens in place under its
  // row; from the map it opens above the list, next to the map.
  const [selectedFromList, setSelectedFromList] = useState(false)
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
    let element: google.maps.places.PlaceAutocompleteElement | null = null
    let cancelled = false

    const listener = async (ev: google.maps.places.PlacePredictionSelectEvent) => {
      const place = ev.placePrediction.toPlace()
      await place.fetchFields({ fields: ['displayName', 'location'] })
      if (!place.location) return
      setSelected(null)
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
  }, [])

  const filtered = places
    .filter((p) => (activeCategory ? p.category === activeCategory : true))
    .filter((p) => (favoritesOnly ? p.is_favorite : true))

  const handlePinClick = useCallback((p: Place) => {
    setAdding(false)
    setSelected(p)
    setSelectedFromList(false)
  }, [])

  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      if (adding) setPendingLatLng({ lat, lng })
    },
    [adding]
  )

  function openFromList(p: Place) {
    setAdding(false)
    if (selected?.id === p.id && selectedFromList) {
      setSelected(null) // tapping the open entry again folds it away
      return
    }
    setSelected(p)
    setSelectedFromList(true)
    requestAnimationFrame(() =>
      document.querySelector('.entry-open .detail-spread')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    )
  }

  function startAdding() {
    setSelected(null)
    setAdding(true)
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

  function handleDeleted(id: string) {
    setPlaces((prev) => prev.filter((x) => x.id !== id))
    setSelected(null)
  }

  return (
    <div className="app-shell">
      <div className="passport-book">
        <CornerFrame />

        <header className="book-header">
          <ImmigrationStamp date={STAMP_DATE} />
          <AirmailMark />
          <Emblem />
          <p className="book-owner">mingiekangz's</p>
          <h1 className="book-title">Foodie Passport</h1>
          <p className="book-subtitle">Singapore · {places.length} places collected</p>
        </header>

        <div className="toolbar">
          <div className="search-wrap">
            <div ref={searchContainerRef} />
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
              pendingLocation={pendingLatLng}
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

        {selected && !adding && !selectedFromList && (
          <PlaceDetail
            place={selected}
            onClose={() => setSelected(null)}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
          />
        )}

        <EntryList
          places={filtered}
          onSelect={openFromList}
          openId={selected && !adding && selectedFromList ? selected.id : null}
          renderOpen={(p) => (
            <PlaceDetail
              place={selected ?? p}
              onClose={() => setSelected(null)}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          )}
        />
      </div>
    </div>
  )
}
