'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { Place } from '@/lib/supabaseClient'
import { categoryInfo } from '@/lib/categories'

type Props = {
  places: Place[]
  placingMode: boolean
  onPinClick: (place: Place) => void
  onMapClick: (lat: number, lng: number) => void
  center: [number, number]
}

function makeIcon(category: string) {
  const info = categoryInfo(category)
  return L.divIcon({
    html: `<div class="pin-icon" style="background:${info.color}"><span>${info.emoji}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    className: '',
  })
}

export default function MapView({ places, placingMode, onPinClick, onMapClick, center }: Props) {
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current).setView(center, 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const handler = (e: L.LeafletMouseEvent) => {
      if (placingMode) onMapClick(e.latlng.lat, e.latlng.lng)
    }
    map.on('click', handler)
    return () => {
      map.off('click', handler)
    }
  }, [placingMode, onMapClick])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = places.map((p) => {
      const marker = L.marker([p.lat, p.lng], { icon: makeIcon(p.category) }).addTo(map)
      marker.on('click', () => onPinClick(p))
      return marker
    })
  }, [places, onPinClick])

  return <div ref={containerRef} style={{ height: '100%', width: '100%' }} />
}
