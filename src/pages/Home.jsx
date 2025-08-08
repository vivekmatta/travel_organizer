import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import LocationForm from '../components/LocationForm.jsx'
import { emitLocalSync } from '../utils/sync.js'

export default function Home() {
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState(() => {
    const saved = localStorage.getItem('pp:form')
    return saved ? JSON.parse(saved) : { start: '', end: '', days: 3, travelers: 2, waypoints: [] }
  })

  useEffect(() => {
    localStorage.setItem('pp:form', JSON.stringify(formValues))
  }, [formValues])

  const onSubmit = (values) => {
    setFormValues(values)
    emitLocalSync()
    navigate('/map')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <section className="text-center py-10">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          Plan smarter journeys with <span className="text-indigo-600">Path</span>Planner
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Enter your trip details and instantly visualize routes and points of interest. Build a beautiful itinerary in minutes.
        </p>
      </section>

      <section className="bg-white shadow-md rounded-2xl p-6">
        <LocationForm
          initialValues={formValues}
          onChange={(v) => setFormValues(v)}
          onSubmit={onSubmit}
        />
        <div className="mt-4 text-sm text-gray-500">
          Or explore the <Link to="/map" className="text-indigo-600 hover:underline">map</Link> directly.
        </div>
      </section>
    </div>
  )
}


