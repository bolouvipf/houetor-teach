// components/HouetorTeachLogo.tsx
// HOUETOR TEACH brand logo — bee SVG + H.Teach wordmark

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

export default function HouetorTeachLogo({ size = 'md', showText = true }: LogoProps) {
  const sizes = { sm: 24, md: 32, lg: 48 }
  const s = sizes[size]

  return (
    <div className="flex items-center gap-2">
      <svg width={s} height={s} viewBox="0 0 32 32" fill="none">
        {/* Body */}
        <ellipse cx="16" cy="18" rx="8" ry="10" fill="#E8714A" />
        {/* Stripes */}
        <ellipse cx="16" cy="15" rx="8" ry="3" fill="#1A1A1A" opacity="0.3" />
        <ellipse cx="16" cy="20" rx="8" ry="3" fill="#1A1A1A" opacity="0.3" />
        {/* Wings */}
        <ellipse cx="8" cy="13" rx="6" ry="4" fill="#F5F0E8" opacity="0.7" transform="rotate(-20 8 13)" />
        <ellipse cx="24" cy="13" rx="6" ry="4" fill="#F5F0E8" opacity="0.7" transform="rotate(20 24 13)" />
        {/* Head */}
        <circle cx="16" cy="9" r="4" fill="#E8714A" />
        {/* Eyes */}
        <circle cx="14.5" cy="8" r="1" fill="#1A1A1A" />
        <circle cx="17.5" cy="8" r="1" fill="#1A1A1A" />
        {/* Antennae */}
        <path d="M14 6 Q11 2 9 1" stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M18 6 Q21 2 23 1" stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="9" cy="1" r="1" fill="#E8714A" />
        <circle cx="23" cy="1" r="1" fill="#E8714A" />
      </svg>
      {showText && (
        <span
          style={{
            color: 'var(--ht-text)',
            fontSize: size === 'sm' ? '14px' : size === 'md' ? '18px' : '24px',
          }}
          className="font-bold tracking-tight"
        >
          H.<span style={{ color: 'var(--ht-primary)' }}>Teach</span>
        </span>
      )}
    </div>
  )
}