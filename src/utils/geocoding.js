const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || ''

export async function searchPlaces(query) {
  if (!query || query.trim().length < 2) return []
  try {
    const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`)
    url.searchParams.set('access_token', MAPBOX_TOKEN)
    url.searchParams.set('autocomplete', 'true')
    url.searchParams.set('limit', '5')
    url.searchParams.set('types', 'place,postcode,locality,region,address,poi')
    const res = await fetch(url.toString())
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data.features) ? data.features : []
  } catch (e) {
    return []
  }
}


