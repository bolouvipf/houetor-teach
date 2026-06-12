// components/HouetorTeachLogo.tsx
// H.Teach logo — ellipse + geometric face + wordmark
// Brand Kit HOUETOR 2026 — couleur signature Saphir #4F7EFF

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

export default function HouetorTeachLogo({ size = 'md', showText = true }: LogoProps) {
  // Échelles relatives à la taille de l'ellipse
  const scales = { sm: 0.5, md: 0.75, lg: 1 }
  const sc = scales[size]

  // Dimensions base (depuis le SVG original 300×160, ellipse cx=75 cy=80)
  const ellipseW = Math.round(132 * sc)  // rx=66 × 2
  const ellipseH = Math.round(70 * sc)   // ry=35 × 2
  const svgW = showText
    ? Math.round(300 * sc)
    : ellipseW + 8
  const svgH = Math.round(160 * sc)

  const cx = ellipseW / 2 + 4
  const cy = svgH / 2

  // Facteur d'échelle pour les éléments internes
  const f = sc

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ellipse */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={Math.round(66 * f)}
        ry={Math.round(35 * f)}
        stroke="#4F7EFF"
        strokeWidth={Math.max(1.5, 3 * f)}
        fill="none"
      />

      {/* Yeux carrés */}
      <rect
        x={cx - Math.round(27 * f)}
        y={cy - Math.round(16 * f)}
        width={Math.round(14 * f)}
        height={Math.round(14 * f)}
        rx={Math.round(3 * f)}
        fill="#F0EDE6"
      />
      <rect
        x={cx + Math.round(13 * f)}
        y={cy - Math.round(16 * f)}
        width={Math.round(14 * f)}
        height={Math.round(14 * f)}
        rx={Math.round(3 * f)}
        fill="#F0EDE6"
      />

      {/* Bouche point */}
      <circle
        cx={cx}
        cy={cy + Math.round(17 * f)}
        r={Math.round(6 * f)}
        fill="#4F7EFF"
      />

      {/* Wordmark — affiché seulement si showText */}
      {showText && (
        <>
          <text
            x={Math.round(158 * f) + 4}
            y={Math.round(86 * f)}
            fontFamily="'Space Grotesk', Helvetica, sans-serif"
            fontWeight="700"
            fontSize={Math.round(32 * f)}
            letterSpacing="-1"
            fill="#F0EDE6"
          >
            <tspan fill="#4F7EFF">H.</tspan>Teach
          </text>
          <text
            x={Math.round(158 * f) + 4}
            y={Math.round(104 * f)}
            fontFamily="'Space Grotesk', Helvetica, sans-serif"
            fontWeight="500"
            fontSize={Math.round(11 * f)}
            letterSpacing="3"
            fill="#7A9E8E"
          >
            BY HOUETOR
          </text>
        </>
      )}
    </svg>
  )
}