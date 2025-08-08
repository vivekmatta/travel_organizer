export function splitIntoDays(stops, numDays) {
  const safeDays = Math.max(1, Number(numDays) || 1)
  const result = Array.from({ length: safeDays }, () => [])
  if (!Array.isArray(stops) || stops.length === 0) return result

  for (let i = 0; i < stops.length; i += 1) {
    const dayIndex = i % safeDays
    result[dayIndex].push(stops[i])
  }
  return result
}


