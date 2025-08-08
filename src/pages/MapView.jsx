import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import POIFilters from '../components/POIFilters.jsx'
import POICard from '../components/POICard.jsx'
import { getDummyPOIs, computeRouteBounds, filterPoisAlongRoute } from '../utils/mapboxUtils.js'
import { emitLocalSync } from '../utils/sync.js'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ''

export default function MapView() {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const [filters, setFilters] = useState({ food: true, attractions: true, rest: true })
  const [pois, setPois] = useState([])
  const [search, setSearch] = useState('')
  const [addedIds, setAddedIds] = useState(() => new Set((JSON.parse(localStorage.getItem('pp:itinerary') || '[]')).map(p => p.id)))

  useEffect(() => {
    const saved = localStorage.getItem('pp:form')
    const form = saved ? JSON.parse(saved) : { start: 'San Francisco, CA', end: 'Los Angeles, CA' }
    setPois(getDummyPOIs(filters))

    if (mapRef.current || !mapContainerRef.current) return

    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-122.4194, 37.7749],
      zoom: 4,
    })

    mapRef.current.on('load', () => {
      const route = [
        [-122.4194, 37.7749],
        [-118.2437, 34.0522],
      ]

      if (!mapRef.current.getSource('route')) {
        mapRef.current.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: route },
          },
        })
        mapRef.current.addLayer({
          id: 'route-line',
          type: 'line',
          source: 'route',
          paint: { 'line-color': '#4f46e5', 'line-width': 4 },
        })
      }

      const bounds = computeRouteBounds(route)
      mapRef.current.fitBounds(bounds, { padding: 80 })

      const along = filterPoisAlongRoute(getDummyPOIs(filters), route)
      along.forEach((p) => {
        const el = document.createElement('div')
        el.className = 'w-3 h-3 bg-indigo-600 rounded-full border-2 border-white shadow'
        new mapboxgl.Marker(el).setLngLat(p.coordinates).addTo(mapRef.current)
      })
    })

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const route = [
      [-122.4194, 37.7749],
      [-118.2437, 34.0522],
    ]
    const list = filterPoisAlongRoute(getDummyPOIs(filters), route)
    const filteredBySearch = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    setPois(filteredBySearch)
  }, [filters, search])

  const addToItinerary = (poi) => {
    const raw = localStorage.getItem('pp:itinerary')
    const list = raw ? JSON.parse(raw) : []
    const exists = list.find((x) => x.id === poi.id)
    if (!exists) {
      list.push(poi)
      localStorage.setItem('pp:itinerary', JSON.stringify(list))
      setAddedIds(new Set(list.map((p) => p.id)))
      emitLocalSync()
    }
  }

  const removeFromItinerary = (poi) => {
    const raw = localStorage.getItem('pp:itinerary')
    const list = raw ? JSON.parse(raw) : []
    const next = list.filter((x) => x.id !== poi.id)
    localStorage.setItem('pp:itinerary', JSON.stringify(next))
    setAddedIds(new Set(next.map((p) => p.id)))
    emitLocalSync()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-[60vh] lg:h-[75vh] rounded-2xl overflow-hidden border border-gray-200">
        <div ref={mapContainerRef} className="w-full h-full rounded-2xl overflow-hidden shadow" />
      </div>
      <div className="space-y-4">
        <POIFilters filters={filters} onChange={setFilters} />
        <div className="bg-white rounded-2xl p-3 shadow-sm">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search POIs"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="space-y-3 max-h-[65vh] overflow-auto pr-1">
          {pois.map((p) => (
            <POICard key={p.id} poi={p} onAdd={addToItinerary} onRemove={removeFromItinerary} added={addedIds.has(p.id)} />
          ))}
        </div>
      </div>
    </div>
  )
}


