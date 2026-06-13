import Link from 'next/link'
import HouetorTeachLogo from '../components/HouetorTeachLogo'

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}
    >
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,113,74,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(232,113,74,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative text-center max-w-md">
        <div className="inline-flex items-center justify-center mb-8">
          <HouetorTeachLogo size="lg" />
        </div>

        <div
          className="text-8xl font-bold mb-4 select-none"
          style={{ color: 'var(--ht-primary)', opacity: 0.15, lineHeight: 1 }}
        >
          404
        </div>

        <h1 className="text-xl font-semibold mb-2" style={{ color: 'var(--ht-text)' }}>
          Page introuvable
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--ht-text-muted)' }}>
          Cette page n&apos;existe pas ou a été déplacée.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/auth/login"
            className="text-sm px-5 py-2.5 rounded-lg transition-colors"
            style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
          >
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  )
}
