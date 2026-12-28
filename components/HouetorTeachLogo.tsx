// components/HouetorTeachLogo.tsx
// H.Teach — Logo Néon Radial
// Verre, néon cyan, forme tranchante

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

export default function HouetorTeachLogo({ size = 'md', showText = true }: LogoProps) {
  const scales = { sm: 0.6, md: 1, lg: 1.4 }
  const sc = scales[size]

  return (
    <div className="flex items-center gap-2">
      {/* Néon noyau */}
      <div
        className="relative w-8 h-8 rounded-lg"
        style={{
          width: 32 * sc,
          height: 32 * sc,
          background: 'radial-gradient(circle at 30% 30%, #00f3ff, #0066ff)',
          boxShadow: '0 0 15px rgba(0,243,255,0.8), 0 0 30px rgba(0,243,255,0.4)',
        }}
      >
        <div className="absolute inset-0 rounded-lg opacity-20" />
        <svg
          width={16 * sc}
          height={16 * sc}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#000"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 8v4M8 12h4" />
        </svg>
      </div>

      {showText && (
        <div className="text-right">
          <span
            className="block text-xs font-black tracking-wider uppercase"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              color: '#00f3ff',
              textShadow: '0 0 8px rgba(0,243,255,0.8)',
              letterSpacing: '0.1em',
              fontSize: 14 * sc,
            }}
          >
            H.Teach
          </span>
          <span
            className="block text-[10px] font-semibold tracking-[0.2em] uppercase"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              color: 'rgba(0,243,255,0.4)',
              letterSpacing: '0.2em',
              fontSize: 8 * sc,
            }}
          >
            VOID NEON
          </span>
        </div>
      )}
    </div>
  )
}
