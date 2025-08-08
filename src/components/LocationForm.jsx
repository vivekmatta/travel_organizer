import { useEffect, useRef, useState } from 'react'
import { MapPinIcon, CalendarIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { searchPlaces } from '../utils/geocoding.js'

export default function LocationForm({ initialValues, onSubmit, onChange }) {
  const [values, setValues] = useState(initialValues || { start: '', end: '', days: 3, travelers: 2, waypoints: [] })
  const [startResults, setStartResults] = useState([])
  const [endResults, setEndResults] = useState([])
  const debounceRef = useRef()
  const startBoxRef = useRef(null)
  const endBoxRef = useRef(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((prev) => {
      const next = { ...prev, [name]: value }
      localStorage.setItem('pp:form', JSON.stringify(next))
      onChange?.(next)
      return next
    })
  }

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setStartResults(await searchPlaces(values.start))
    }, 250)
    return () => clearTimeout(debounceRef.current)
  }, [values.start])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setEndResults(await searchPlaces(values.end))
    }, 250)
    return () => clearTimeout(debounceRef.current)
  }, [values.end])

  useEffect(() => {
    const handler = (e) => {
      if (startBoxRef.current && !startBoxRef.current.contains(e.target)) setStartResults([])
      if (endBoxRef.current && !endBoxRef.current.contains(e.target)) setEndResults([])
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      start: values.start.trim(),
      end: values.end.trim(),
      days: Number(values.days) || 1,
      travelers: Number(values.travelers) || 1,
      waypoints: values.waypoints || [],
    }
    localStorage.setItem('pp:form', JSON.stringify(payload))
    onChange?.(payload)
    onSubmit?.(payload)
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="col-span-1" ref={startBoxRef}>
        <label className="block text-sm font-medium text-gray-700 mb-1">Start location</label>
        <div className="relative">
          <MapPinIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            name="start"
            value={values.start}
            onChange={handleChange}
            placeholder="e.g., San Francisco, CA"
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
          {startResults.length > 0 && (
            <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              {startResults.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50"
                  onClick={() => {
                    setValues((prev) => {
                      const next = { ...prev, start: f.place_name }
                      localStorage.setItem('pp:form', JSON.stringify(next))
                      onChange?.(next)
                      return next
                    })
                    setStartResults([])
                  }}
                >
                  <span className="block text-sm font-medium">{f.text}</span>
                  <span className="block text-xs text-gray-500 truncate">{f.place_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="col-span-1" ref={endBoxRef}>
        <label className="block text-sm font-medium text-gray-700 mb-1">End location</label>
        <div className="relative">
          <MapPinIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            name="end"
            value={values.end}
            onChange={handleChange}
            placeholder="e.g., Los Angeles, CA"
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
          {endResults.length > 0 && (
            <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              {endResults.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50"
                  onClick={() => {
                    setValues((prev) => {
                      const next = { ...prev, end: f.place_name }
                      localStorage.setItem('pp:form', JSON.stringify(next))
                      onChange?.(next)
                      return next
                    })
                    setEndResults([])
                  }}
                >
                  <span className="block text-sm font-medium">{f.text}</span>
                  <span className="block text-xs text-gray-500 truncate">{f.place_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Waypoints */}
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Waypoints (optional)</label>
        <div className="bg-gray-50 rounded-xl p-3 max-h-48 overflow-y-auto border border-gray-200">
          <WaypointList
          waypoints={values.waypoints || []}
          onChange={(wps) => {
            setValues((prev) => {
              const next = { ...prev, waypoints: wps }
              localStorage.setItem('pp:form', JSON.stringify(next))
              onChange?.(next)
              return next
            })
          }}
          />
        </div>
      </div>
      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Trip duration (days)</label>
        <div className="relative">
          <CalendarIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            name="days"
            type="number"
            min={1}
            value={values.days}
            onChange={handleChange}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
        </div>
      </div>
      <div className="col-span-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">Travelers</label>
        <div className="relative">
          <UserGroupIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            name="travelers"
            type="number"
            min={1}
            value={values.travelers}
            onChange={handleChange}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
        </div>
      </div>
      <div className="md:col-span-2 flex justify-end">
        <button type="submit" className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition">
          Generate Itinerary
        </button>
      </div>
    </form>
  )
}

function WaypointList({ waypoints, onChange }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const debounceRef = useRef()
  const boxRef = useRef(null)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setResults(await searchPlaces(query))
    }, 250)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  useEffect(() => {
    const handler = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setResults([])
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  const addWaypoint = (placeName) => {
    onChange([...(waypoints || []), placeName])
    setQuery('')
    setResults([])
  }

  const removeWaypoint = (idx) => {
    const next = (waypoints || []).slice()
    next.splice(idx, 1)
    onChange(next)
  }

  return (
    <div className="space-y-2" ref={boxRef}>
      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Add a stop between start and end"
          className="w-full pr-4 py-3 pl-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
        {results.length > 0 && (
          <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-64 overflow-y-auto">
            {results.map((f) => (
              <button
                type="button"
                key={f.id}
                className="w-full text-left px-3 py-2 hover:bg-gray-50"
                onClick={() => addWaypoint(f.place_name)}
              >
                <span className="block text-sm font-medium">{f.text}</span>
                <span className="block text-xs text-gray-500 truncate">{f.place_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {(waypoints || []).length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {waypoints.map((w, i) => (
            <li key={`${w}-${i}`} className="px-3 py-1.5 rounded-lg bg-gray-100 text-sm">
              <span>{w}</span>
              <button className="ml-2 text-gray-500 hover:text-gray-700" onClick={() => removeWaypoint(i)}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}


