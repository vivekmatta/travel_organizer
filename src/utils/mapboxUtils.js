export function getDummyPOIs(filters) {
  const all = [
    { id: 'p1', name: 'Golden Gate Bridge View', category: 'attractions', coordinates: [-122.4783, 37.8199] },
    { id: 'p2', name: 'Mission Tacos', category: 'food', coordinates: [-122.414, 37.7599] },
    { id: 'p3', name: 'I-5 Rest Stop', category: 'rest', coordinates: [-121.5, 36.8] },
    { id: 'p4', name: 'Griffith Observatory', category: 'attractions', coordinates: [-118.3004, 34.1184] },
    { id: 'p5', name: 'Best Burger LA', category: 'food', coordinates: [-118.2437, 34.0522] },
    { id: 'p6', name: 'Hearst Castle', category: 'attractions', coordinates: [-121.1687, 35.6852] },
    { id: 'p7', name: 'Carmel-by-the-Sea Lunch', category: 'food', coordinates: [-121.9189, 36.5552] },
    { id: 'p8', name: 'San Luis Obispo Rest', category: 'rest', coordinates: [-120.6596, 35.2828] },
    { id: 'p9', name: 'Santa Barbara Pier', category: 'attractions', coordinates: [-119.6982, 34.4208] },
    { id: 'p10', name: 'In-N-Out Burger', category: 'food', coordinates: [-119.818, 34.443] },
    { id: 'p11', name: 'Monterey Bay Aquarium', category: 'attractions', coordinates: [-121.9018, 36.6181] },
    { id: 'p12', name: 'Pismo Beach Boardwalk', category: 'attractions', coordinates: [-120.643, 35.1428] },
    { id: 'p13', name: 'Paso Robles Winery', category: 'food', coordinates: [-120.692, 35.626] },
    { id: 'p14', name: 'Gaviota Rest Area', category: 'rest', coordinates: [-120.226, 34.505] },
    { id: 'p15', name: 'Ventura Tacos', category: 'food', coordinates: [-119.293, 34.280] },
  ]
  return all.filter((p) => filters?.[p.category] ?? true)
}

export function computeRouteBounds(routeCoords) {
  const lons = routeCoords.map((c) => c[0])
  const lats = routeCoords.map((c) => c[1])
  const minX = Math.min(...lons)
  const maxX = Math.max(...lons)
  const minY = Math.min(...lats)
  const maxY = Math.max(...lats)
  return [
    [minX, minY],
    [maxX, maxY],
  ]
}

export function filterPoisAlongRoute(pois, route, maxDistanceKm = 25) {
  const toRad = (d) => (d * Math.PI) / 180
  const R = 6371
  const distance = (a, b) => {
    const dLat = toRad(b[1] - a[1])
    const dLon = toRad(b[0] - a[0])
    const lat1 = toRad(a[1])
    const lat2 = toRad(b[1])
    const h =
      Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
    return 2 * R * Math.asin(Math.sqrt(h))
  }
  const segments = []
  for (let i = 0; i < route.length - 1; i += 1) segments.push([route[i], route[i + 1]])
  return pois.filter((p) => {
    return segments.some(([a, b]) => distanceToSegmentKm(p.coordinates, a, b, distance) <= maxDistanceKm)
  })
}

function distanceToSegmentKm(point, a, b, distanceFn) {
  const distanceToLine = (p, v, w) => {
    const l2 = (v[0] - w[0]) ** 2 + (v[1] - w[1]) ** 2
    if (l2 === 0) return distanceFn(p, v)
    let t = ((p[0] - v[0]) * (w[0] - v[0]) + (p[1] - v[1]) * (w[1] - v[1])) / l2
    t = Math.max(0, Math.min(1, t))
    const proj = [v[0] + t * (w[0] - v[0]), v[1] + t * (w[1] - v[1])]
    return distanceFn(p, proj)
  }
  return distanceToLine(point, a, b)
}


