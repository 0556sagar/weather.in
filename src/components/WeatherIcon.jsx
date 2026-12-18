import { motion } from 'framer-motion'

// Shared gradient defs injected once
export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="gradSun">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="60%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <linearGradient id="gradCloudLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="gradCloudDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="gradMoon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0e7ff" />
          <stop offset="100%" stopColor="#a5b4fc" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function SunRays({ cx, cy, r }) {
  return (
    <motion.g
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      style={{ originX: `${cx}px`, originY: `${cy}px` }}
    >
      {[...Array(8)].map((_, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy - r - 12}
          x2={cx}
          y2={cy - r - 3}
          stroke="#fbbf24"
          strokeWidth="4.5"
          strokeLinecap="round"
          transform={`rotate(${i * 45} ${cx} ${cy})`}
        />
      ))}
    </motion.g>
  )
}

export default function WeatherIcon({ icon = 'sun', isDay = true, size = 120 }) {
  const vb = 120
  const c = vb / 2

  if (icon === 'sun' || icon === 'moon') {
    if (!isDay || icon === 'moon') {
      return (
        <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
          <motion.g
            animate={{ rotate: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <circle cx="60" cy="60" r="26" fill="url(#gradMoon)" />
            <circle cx="52" cy="54" r="5" fill="#c7d2fe" opacity="0.7" />
            <circle cx="66" cy="68" r="3.5" fill="#c7d2fe" opacity="0.6" />
            <circle cx="68" cy="50" r="2.5" fill="#c7d2fe" opacity="0.5" />
          </motion.g>
          <circle cx="86" cy="42" r="2" fill="#e0e7ff" />
          <circle cx="94" cy="56" r="1.5" fill="#e0e7ff" opacity="0.7" />
          <circle cx="82" cy="30" r="1.2" fill="#e0e7ff" opacity="0.5" />
        </svg>
      )
    }
    return (
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
        <SunRays cx={60} cy={60} r={26} />
        <motion.circle
          cx="60"
          cy="60"
          r="26"
          fill="url(#gradSun)"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '60px', originY: '60px' }}
        />
      </svg>
    )
  }

  if (icon === 'sun-cloud') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
        {isDay ? (
          <>
            <SunRays cx={44} cy={40} r={15} />
            <circle cx="44" cy="40" r="15" fill="url(#gradSun)" />
          </>
        ) : (
          <>
            <circle cx="44" cy="40" r="14" fill="url(#gradMoon)" />
            <circle cx="40" cy="36" r="3" fill="#c7d2fe" opacity="0.7" />
          </>
        )}
        <motion.path
          d="M38 92 a15 15 0 0 1 2 -29 a21 21 0 0 1 40 -4 a16 16 0 0 1 6 31 a18 18 0 0 1 -15 2 a18 18 0 0 1 -33 0z"
          fill="url(#gradCloudLight)"
          animate={{ x: [0, 4, 0, -4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    )
  }

  if (icon === 'cloud' || icon === 'fog') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
        <motion.path
          d="M34 76 a15 15 0 0 1 2 -29 a21 21 0 0 1 40 -4 a16 16 0 0 1 6 31 a18 18 0 0 1 -15 2 a18 18 0 0 1 -33 0z"
          fill="url(#gradCloudLight)"
          opacity={icon === 'fog' ? 0.85 : 1}
          animate={{ x: [0, 5, 0, -5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        {icon === 'fog' && (
          <>
            <motion.line
              x1="30" y1="88" x2="90" y2="88"
              stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round"
              animate={{ x: [-6, 6, -6] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.line
              x1="38" y1="98" x2="82" y2="98"
              stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"
              animate={{ x: [6, -6, 6] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </>
        )}
      </svg>
    )
  }

  if (icon === 'rain' || icon === 'sleet') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
        <motion.path
          d="M36 72 a15 15 0 0 1 2 -29 a21 21 0 0 1 40 -4 a16 16 0 0 1 6 31 a18 18 0 0 1 -15 2 a18 18 0 0 1 -33 0z"
          fill="url(#gradCloudDark)"
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        {[46, 60, 74].map((x, i) => (
          <motion.line
            key={x}
            x1={x} y1="80" x2={x - 5} y2="94"
            stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round"
            animate={{ y: [0, 20], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.35, ease: 'easeIn' }}
          />
        ))}
      </svg>
    )
  }

  if (icon === 'snow') {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
        <motion.path
          d="M36 72 a15 15 0 0 1 2 -29 a21 21 0 0 1 40 -4 a16 16 0 0 1 6 31 a18 18 0 0 1 -15 2 a18 18 0 0 1 -33 0z"
          fill="url(#gradCloudLight)"
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        {[46, 60, 74].map((x, i) => (
          <motion.g
            key={x}
            animate={{ y: [0, 22], opacity: [0, 1, 0], rotate: [0, 120] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.5, ease: 'linear' }}
            style={{ originX: `${x}px`, originY: '84px' }}
          >
            <line x1={x - 5} y1="84" x2={x + 5} y2="84" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
            <line x1={x} y1="79" x2={x} y2="89" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
            <line x1={x - 3.5} y1="80.5" x2={x + 3.5} y2="87.5" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
            <line x1={x + 3.5} y1="80.5" x2={x - 3.5} y2="87.5" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        ))}
      </svg>
    )
  }

  // storm
  return (
    <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none">
      <motion.path
        d="M36 70 a15 15 0 0 1 2 -29 a21 21 0 0 1 40 -4 a16 16 0 0 1 6 31 a18 18 0 0 1 -15 2 a18 18 0 0 1 -33 0z"
        fill="url(#gradCloudDark)"
        animate={{ x: [0, 3, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M58 76 L52 94 L62 92 L56 110"
        stroke="#fde047"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        animate={{ opacity: [1, 0.2, 1, 1, 0.4, 1], scale: [1, 0.96, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '58px', originY: '90px' }}
      />
    </svg>
  )
}
