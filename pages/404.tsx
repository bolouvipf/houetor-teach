// pages/404.tsx
// H.Teach — 404 VOID NEON

import Link from 'next/link'
import HouetorTeachLogo from '../components/HouetorTeachLogo'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#020205' }}>
      <div className="void-grid" />
      <div className="text-center max-w-md">
        <div className="mb-8">
          <HouetorTeachLogo size="lg" showText />
        </div>

        <div className="text-9xl font-black mb-4 void-neon-text select-none" style={{ lineHeight: 1 }}>
          404
        </div>

        <h1 className="text-2xl font-black uppercase mb-2 void-ink">Nulle part ici</h1>
        <p className="text-sm void-text-muted mb-10">
          Cette page n’existe pas dans le vide.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link href="/" className="void-btn text-sm px-8 py-3.5">
            Retour à l’accueil
          </Link>
          <Link href="/auth/login" className="void-btn-ghost text-sm px-8 py-3.5">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  )
}
