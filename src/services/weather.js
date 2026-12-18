// Open-Meteo — completely free, no API key required.
// Docs: https://open-meteo.com/en/docs

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

export const WMO_CODES = {
  0: { label: 'Clear Sky', icon: 'sun' },
  1: { label: 'Mainly Clear', icon: 'sun-cloud' },
  2: { label: 'Partly Cloudy', icon: 'sun-cloud' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Fog', icon: 'fog' },
  48: { label: 'Rime Fog', icon: 'fog' },
  51: { label: 'Light Drizzle', icon: 'rain' },
  53: { label: 'Drizzle', icon: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'rain' },
  56: { label: 'Freezing Drizzle', icon: 'sleet' },
  57: { label: 'Freezing Drizzle', icon: 'sleet' },
  61: { label: 'Light Rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain' },
  66: { label: 'Freezing Rain', icon: 'sleet' },
  67: { label: 'Freezing Rain', icon: 'sleet' },
  71: { label: 'Light Snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy Snow', icon: 'snow' },
  77: { label: 'Snow Grains', icon: 'snow' },
  80: { label: 'Rain Showers', icon: 'rain' },
  81: { label: 'Rain Showers', icon: 'rain' },
  82: { label: 'Violent Showers', icon: 'rain' },
  85: { label: 'Snow Showers', icon: 'snow' },
  86: { label: 'Snow Showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm + Hail', icon: 'storm' },
  99: { label: 'Thunderstorm + Hail', icon: 'storm' },
}

export function codeInfo(code) {
  return WMO_CODES[code] || { label: 'Unknown', icon: 'sun' }
}

export async function searchCities(query) {
  if (!query || query.length < 2) return []
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=8&language=en&format=json`
  const res = await fetch(url)
  if (!res.ok) throw new Error('City search failed')
  const data = await res.json()
  return (data.results || []).map((c) => ({
    id: c.id,
    name: c.name,
    country: c.country,
    admin1: c.admin1 || '',
    lat: c.latitude,
    lon: c.longitude,
    flag: countryFlag(c.country_code),
  }))
}

export async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'pressure_msl',
      'cloud_cover',
    ].join(','),
    hourly: ['temperature_2m', 'weather_code', 'precipitation_probability'].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  })
  const res = await fetch(`${FORECAST_URL}?${params}`)
  if (!res.ok) throw new Error('Weather fetch failed')
  return res.json()
}

export async function reverseLookup(lat, lon) {
  // Open-Meteo has no free reverse geocoding; use BigDataCloud free client API.
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    )
    if (!res.ok) throw new Error()
    const d = await res.json()
    return {
      name: d.city || d.locality || d.principalSubdivision || 'My Location',
      country: d.countryName || '',
      admin1: d.principalSubdivision || '',
      lat,
      lon,
      flag: countryFlag(d.countryCode || ''),
    }
  } catch {
    return { name: 'My Location', country: '', admin1: '', lat, lon, flag: '📍' }
  }
}

function countryFlag(code) {
  if (!code || code.length !== 2) return '🌍'
  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split('')
      .map((c) => 127397 + c.charCodeAt(0))
  )
}
