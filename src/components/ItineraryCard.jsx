import { useEffect, useRef, useState } from 'react'
import { searchPlaces } from '../utils/geocoding.js'

export default function ItineraryCard({ dayIndex, dateLabel, stops, onRemoveStop, onAddStop }) {
  const [adding, setAdding] = useState(false)
  const [customName, setCustomName] = useState('')
  const [results, setResults] = useState([])
  const debounceRef = useRef()
  const boxRef = useRef(null)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setResults(await searchPlaces(customName))
    }, 250)
    return () => clearTimeout(debounceRef.current)
  }, [customName])

  useEffect(() => {
    const handler = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setResults([])
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  return (
    <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Day {dayIndex + 1} • {dateLabel}</h3>
        {!adding ? (
          <button
            className="text-sm px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800"
            onClick={() => setAdding(true)}
          >
            + Add custom stop
          </button>
        ) : (
          <div className="relative" ref={boxRef}>
            <div className="flex items-center gap-2">
              <input
                className="px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500"
                placeholder="Add custom stop"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
              <button
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm"
                onClick={() => {
                  if (!customName.trim()) return
                  onAddStop?.({ name: customName.trim(), category: 'custom' })
                  setCustomName('')
                  setAdding(false)
                }}
              >
                Add
              </button>
              <button className="text-sm text-gray-600" onClick={() => { setAdding(false); setCustomName('') }}>Cancel</button>
            </div>
            {results.length > 0 && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-64 overflow-y-auto">
                {results.map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50"
                    onClick={() => {
                      onAddStop?.({ name: f.place_name, category: 'custom' })
                      setCustomName('')
                      setResults([])
                      setAdding(false)
                    }}
                  >
                    <span className="block text-sm font-medium">{f.text}</span>
                    <span className="block text-xs text-gray-500 truncate">{f.place_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <ul className="space-y-2">
        {stops.length === 0 && (
          <li className="text-sm text-gray-500">No stops yet.</li>
        )}
        {stops.map((s, i) => (
          <li key={`${s.name}-${i}`} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="text-xs text-gray-500 capitalize">{s.category}</p>
            </div>
            <button className="text-sm text-red-600 hover:underline" onClick={() => onRemoveStop?.(i)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}


