export default function POIFilters({ filters, onChange }) {
  const handleToggle = (key) => {
    onChange?.({ ...filters, [key]: !filters[key] })
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-4">
      <div className="flex flex-wrap items-center gap-3">
        {[
          { key: 'food', label: 'Food', color: 'bg-rose-100 text-rose-700 ring-rose-200' },
          { key: 'attractions', label: 'Attractions', color: 'bg-indigo-100 text-indigo-700 ring-indigo-200' },
          { key: 'rest', label: 'Gas / Rest', color: 'bg-emerald-100 text-emerald-700 ring-emerald-200' },
        ].map(({ key, label, color }) => {
          const active = !!filters[key]
          return (
            <button
              key={key}
              onClick={() => handleToggle(key)}
              className={`px-4 py-2 rounded-xl text-sm ring-1 ${active ? color : 'bg-white text-gray-600 ring-gray-200'} hover:shadow transition`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}


