export default function POICard({ poi, onAdd, onRemove, added }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-4 hover:shadow-md transition">
      <div>
        <h4 className="font-semibold text-gray-900">{poi.name}</h4>
        <div className="mt-1 text-xs">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md ring-1 ring-inset ${badgeClass(poi.category)}`}>
            {formatCategory(poi.category)}
          </span>
        </div>
      </div>
      {added ? (
        <button
          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-sm ring-1 ring-red-200 hover:bg-red-100"
          onClick={() => onRemove?.(poi)}
        >
          Remove
        </button>
      ) : (
        <button
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700"
          onClick={() => onAdd?.(poi)}
        >
          Add
        </button>
      )}
    </div>
  )
}

function formatCategory(cat) {
  return (cat || '').replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
}

function badgeClass(cat) {
  switch (cat) {
    case 'food':
      return 'bg-rose-50 text-rose-700 ring-rose-200'
    case 'attractions':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-200'
    case 'rest':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    default:
      return 'bg-gray-50 text-gray-700 ring-gray-200'
  }
}


