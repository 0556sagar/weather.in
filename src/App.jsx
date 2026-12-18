import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WeatherIcon, { IconDefs } from './components/WeatherIcon.jsx'
import {
  searchCities,
  fetchWeather,
  reverseLookup,
  codeInfo,
} from './services/weather.js'

const DEFAULT_CITY = {
  name: 'Mumbai',
  country: 'India',
  admin1: 'Maharashtra',
  lat: 19.076,
  lon: 72.8777,
  flag: '🇮🇳',
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' },
  }),
}

export default function App() {
  const [city, setCity] = useState(DEFAULT_CITY)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [unit, setUnit] = useState('c')
  const searchRef = useRef(null)

  const load = useCallback(async (c) => {
    setLoading(true)
    setError('')
    try {
      const w = await fetchWeather(c.lat, c.lon)
      setData(w)
    } catch (e) {
      setError('Weather load nahi hua. Internet check karo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(city)
  }, [city, load])

  useEffect(() => {
    if (showSearch && searchRef.current) {
      searchRef.current.focus()
    }
  }, [showSearch])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    let alive = true
    setSearching(true)
    const t = setTimeout(async () => {
      try {
        const r = await searchCities(query.trim())
        if (alive) setResults(r)
      } catch {
        if (alive) setResults([])
      } finally {
        if (alive) setSearching(false)
      }
    }, 350)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [query])

  const pickCity = (c) => {
    setCity(c)
    setQuery('')
    setResults([])
    setShowSearch(false)
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation supported nahi hai.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const c = await reverseLookup(pos.coords.latitude, pos.coords.longitude)
        pickCity(c)
      },
      () => setError('Location permission nahi mila.')
    )
  }

  const temp = (v) => {
    if (v == null) return '--'
    if (unit === 'c') return Math.round(v)
    return Math.round((v * 9) / 5 + 32)
  }

  const cur = data?.current
  const info = cur ? codeInfo(cur.weather_code) : null
  const isDay = cur?.is_day === 1

  const hourly = buildHourly(data)
  const daily = buildDaily(data)

  return (
    <div className="min-h-full relative overflow-hidden">
      <IconDefs />
      <Background icon={info?.icon} isDay={isDay} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 pb-16 pt-6">
        {/* Header */}
        <motion.header
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center gap-2.5">
            <motion.img
              src="/logo.svg"
              alt="weather.in"
              className="w-9 h-9 rounded-xl"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <h1 className="text-xl font-extrabold tracking-tight">
              weather<span className="text-gradient">.in</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUnit(unit === 'c' ? 'f' : 'c')}
              className="glass px-3 py-1.5 text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              °{unit.toUpperCase()}
            </button>
            <button
              onClick={() => setShowSearch((s) => !s)}
              className="glass w-9 h-9 flex items-center justify-center hover:bg-white/20 transition-colors"
              aria-label="Search city"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.5" y2="16.5" />
              </svg>
            </button>
          </div>
        </motion.header>

        {/* Search panel */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="glass p-4 mb-6"
            >
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="City search karo… (e.g. Delhi, London, Tokyo)"
                className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 outline-none placeholder-white/40 focus:border-sky-400/60 focus:bg-white/15 transition-all"
              />
              {searching && (
                <p className="text-sm text-white/50 mt-3 px-1">Searching…</p>
              )}
              {results.length > 0 && (
                <ul className="mt-3 space-y-1.5 max-h-64 overflow-y-auto">
                  {results.map((r) => (
                    <li key={r.id}>
                      <button
                        onClick={() => pickCity(r)}
                        className="w-full text-left px-4 py-2.5 rounded-2xl hover:bg-white/10 transition-colors flex items-center gap-3"
                      >
                        <span className="text-xl">{r.flag}</span>
                        <span className="flex-1">
                          <span className="font-semibold">{r.name}</span>
                          <span className="text-white/50 text-sm ml-2">
                            {[r.admin1, r.country].filter(Boolean).join(', ')}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button
                onClick={useMyLocation}
                className="mt-3 w-full text-sm font-semibold text-sky-300 hover:text-sky-200 transition-colors py-2"
              >
                📍 Use my location
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-4 mb-6 border-red-400/40 bg-red-500/10 text-red-200"
          >
            ⚠️ {error}
          </motion.div>
        )}

        {loading && !data && <LoadingScreen />}

        {data && cur && (
          <>
            {/* Current weather hero */}
            <motion.section
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="glass p-6 md:p-8 mb-5 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-white/70">
                    <span className="text-lg">{city.flag}</span>
                    <h2 className="text-lg font-semibold">{city.name}</h2>
                  </div>
                  <p className="text-white/50 text-sm">{[city.admin1, city.country].filter(Boolean).join(', ')}</p>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    className="mt-4 flex items-start"
                  >
                    <span className="text-7xl md:text-8xl font-extrabold tracking-tighter leading-none">
                      {temp(cur.temperature_2m)}
                    </span>
                    <span className="text-3xl font-bold text-white/60 mt-2">°{unit === 'c' ? 'C' : 'F'}</span>
                  </motion.div>
                  <p className="mt-2 text-lg font-medium text-sky-200">{info?.label}</p>
                  <p className="text-white/60 text-sm mt-1">
                    Feels like {temp(cur.apparent_temperature)}° · H {temp(data.daily?.temperature_2m_max?.[0])}° · L{' '}
                    {temp(data.daily?.temperature_2m_min?.[0])}°
                  </p>
                </div>
                <motion.div
                  key={`${info?.icon}-${isDay}`}
                  initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                >
                  <WeatherIcon icon={info?.icon} isDay={isDay} size={130} />
                </motion.div>
              </div>
            </motion.section>

            {/* Stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              {[
                { label: 'Humidity', value: `${cur.relative_humidity_2m}%`, emoji: '💧' },
                { label: 'Wind', value: `${Math.round(cur.wind_speed_10m)} km/h`, emoji: '🌬️' },
                { label: 'Feels Like', value: `${temp(cur.apparent_temperature)}°`, emoji: '🌡️' },
                { label: 'Pressure', value: `${Math.round(cur.pressure_msl)} hPa`, emoji: '🧭' },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  custom={i + 1}
                  className="glass p-4 hover:bg-white/15 transition-colors"
                >
                  <p className="text-white/50 text-xs font-semibold uppercase tracking-wider">
                    {s.emoji} {s.label}
                  </p>
                  <p className="text-2xl font-bold mt-1.5">{s.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Hourly */}
            <motion.section
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="glass p-5 mb-5"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mb-4">
                ⏰ Hourly Forecast
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                {hourly.map((h, i) => (
                  <motion.div
                    key={h.time}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4 }}
                    className="flex-shrink-0 w-[76px] glass bg-white/5 rounded-2xl p-3 flex flex-col items-center gap-1.5 hover:bg-white/15 transition-colors"
                  >
                    <span className="text-xs text-white/60 font-medium">{h.label}</span>
                    <WeatherIcon icon={h.icon} isDay={h.isDay} size={40} />
                    <span className="font-bold">{temp(h.temp)}°</span>
                    {h.pop > 0 && <span className="text-[10px] text-sky-300">💧{h.pop}%</span>}
                  </motion.div>
                ))}
              </div>
            </motion.section>

            {/* Daily */}
            <motion.section
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="glass p-5"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mb-4">
                📅 7-Day Forecast
              </h3>
              <div className="space-y-2">
                {daily.map((d, i) => (
                  <motion.div
                    key={d.date}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i, duration: 0.4 }}
                    className="flex items-center gap-3 rounded-2xl hover:bg-white/5 px-2 py-2 transition-colors"
                  >
                    <span className="w-14 text-sm font-semibold text-white/80">
                      {i === 0 ? 'Today' : d.dayName}
                    </span>
                    <WeatherIcon icon={d.icon} isDay size={34} />
                    <span className="text-xs text-white/50 flex-1 hidden sm:block">{d.label}</span>
                    {d.pop > 0 && <span className="text-xs text-sky-300 w-10">💧{d.pop}%</span>}
                    <div className="flex-1 max-w-[140px] h-1.5 bg-white/10 rounded-full overflow-hidden ml-auto">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300"
                        initial={{ width: 0 }}
                        animate={{ width: `${d.barPercent}%` }}
                        transition={{ duration: 0.8, delay: 0.1 + 0.06 * i }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm">
                      <span className="font-bold">{temp(d.max)}°</span>
                      <span className="text-white/40 ml-1.5">{temp(d.min)}°</span>
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.section>

            <motion.footer
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={4}
              className="text-center text-white/30 text-xs mt-8"
            >
              Powered by Open-Meteo · 100% free · weather.in
            </motion.footer>
          </>
        )}
      </div>
    </div>
  )
}

function buildHourly(data) {
  if (!data?.hourly) return []
  const now = new Date()
  const out = []
  for (let i = 0; i < data.hourly.time.length && out.length < 24; i++) {
    const t = new Date(data.hourly.time[i])
    if (t < now) continue
    const info = codeInfo(data.hourly.weather_code[i])
    const isDay = t.getHours() >= 6 && t.getHours() < 19
    out.push({
      time: data.hourly.time[i],
      label: out.length === 0 ? 'Now' : `${t.getHours() % 12 || 12} ${t.getHours() < 12 ? 'AM' : 'PM'}`,
      temp: data.hourly.temperature_2m[i],
      pop: data.hourly.precipitation_probability?.[i] ?? 0,
      icon: info.icon,
      isDay,
    })
  }
  return out
}

function buildDaily(data) {
  if (!data?.daily) return []
  const allMin = data.daily.temperature_2m_min
  const allMax = data.daily.temperature_2m_max
  const globalMin = Math.min(...allMin)
  const globalMax = Math.max(...allMax)
  const range = Math.max(globalMax - globalMin, 1)
  return data.daily.time.map((date, i) => {
    const t = new Date(date + 'T12:00:00')
    const info = codeInfo(data.daily.weather_code[i])
    return {
      date,
      dayName: t.toLocaleDateString('en', { weekday: 'short' }),
      icon: info.icon,
      label: info.label,
      min: allMin[i],
      max: allMax[i],
      pop: data.daily.precipitation_probability_max?.[i] ?? 0,
      barPercent: ((allMin[i] - globalMin) / range) * 100 * 0.7 + ((allMax[i] - globalMin) / range) * 100 * 0.3,
    }
  })
}

function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-32 gap-4"
    >
      <motion.img
        src="/logo.svg"
        className="w-20 h-20"
        animate={{ y: [0, -14, 0], rotate: [0, 4, -4, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <p className="text-white/50 text-sm animate-pulse">Weather load ho raha hai…</p>
    </motion.div>
  )
}

function Background({ icon, isDay }) {
  const gradient = !isDay
    ? 'from-slate-950 via-indigo-950 to-slate-900'
    : icon === 'rain' || icon === 'storm' || icon === 'sleet'
    ? 'from-slate-950 via-slate-900 to-sky-950'
    : icon === 'snow' || icon === 'fog'
    ? 'from-slate-950 via-slate-800 to-slate-900'
    : icon === 'sun-cloud' || icon === 'cloud'
    ? 'from-slate-950 via-indigo-950 to-sky-950'
    : 'from-amber-950 via-slate-950 to-indigo-950'

  return (
    <div className="fixed inset-0 -z-10">
      <motion.div
        key={gradient}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
        className={`absolute inset-0 bg-gradient-to-br ${gradient}`}
      />
      {/* Floating orbs */}
      <motion.div
        className="absolute w-72 h-72 rounded-full bg-sky-500/10 blur-3xl -top-20 -left-20"
        animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl -bottom-24 -right-16"
        animate={{ y: [0, -30, 0], x: [0, -20, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      {isDay && (icon === 'sun' || icon === 'sun-cloud') && (
        <motion.div
          className="absolute top-10 right-10 w-40 h-40 rounded-full bg-amber-400/15 blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {!isDay && (
        <>
          {[...Array(30)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53) % 100}%`,
              }}
              animate={{ opacity: [0.1, 0.7, 0.1], scale: [1, 1.4, 1] }}
              transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </>
      )}
    </div>
  )
}
