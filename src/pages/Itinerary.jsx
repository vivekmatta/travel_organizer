import { useEffect, useMemo, useState } from 'react'
import ItineraryCard from '../components/ItineraryCard.jsx'
import { splitIntoDays } from '../utils/itineraryBuilder.js'
import { emitLocalSync } from '../utils/sync.js'

export default function Itinerary() {
  const [stops, setStops] = useState([])
  const [days, setDays] = useState(3)

  useEffect(() => {
    const rawForm = localStorage.getItem('pp:form')
    const form = rawForm ? JSON.parse(rawForm) : { days: 3 }
    const rawStops = localStorage.getItem('pp:itinerary')
    const list = rawStops ? JSON.parse(rawStops) : []
    setStops(list)
    setDays(Number(form.days) || 3)
    const handler = () => {
      const newForm = JSON.parse(localStorage.getItem('pp:form') || '{"days":3}')
      const newStops = JSON.parse(localStorage.getItem('pp:itinerary') || '[]')
      setDays(Number(newForm.days) || 3)
      setStops(newStops)
    }
    window.addEventListener('pp:sync', handler)
    return () => window.removeEventListener('pp:sync', handler)
  }, [])

  const byDay = useMemo(() => splitIntoDays(stops, days), [stops, days])

  const removeStop = (dayIndex, idxWithinDay) => {
    const flatIndex = byDay.slice(0, dayIndex).reduce((acc, arr) => acc + arr.length, 0) + idxWithinDay
    const next = stops.slice()
    next.splice(flatIndex, 1)
    setStops(next)
    localStorage.setItem('pp:itinerary', JSON.stringify(next))
    emitLocalSync()
  }

  const addCustomToDay = (dayIndex, stop) => {
    const flatIndex = byDay.slice(0, dayIndex).reduce((acc, arr) => acc + arr.length, 0)
    const next = stops.slice()
    next.splice(flatIndex, 0, stop)
    setStops(next)
    localStorage.setItem('pp:itinerary', JSON.stringify(next))
    emitLocalSync()
  }

  const startDate = new Date()

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Your Itinerary</h2>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 rounded-xl border border-gray-300 text-sm">Share</button>
          <button className="px-4 py-2 rounded-xl bg-gray-900 text-white text-sm">Export</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {byDay.map((stopsForDay, idx) => {
          const date = new Date(startDate)
          date.setDate(startDate.getDate() + idx)
          const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
          return (
            <ItineraryCard
              key={idx}
              dayIndex={idx}
              dateLabel={label}
              stops={stopsForDay}
              onRemoveStop={(stopIdx) => removeStop(idx, stopIdx)}
              onAddStop={(stop) => addCustomToDay(idx, stop)}
            />
          )
        })}
      </div>
    </div>
  )
}


