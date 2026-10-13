// pages/index.tsx
// HOUETOR TEACH landing page — hero, features, CTA to /auth/register

import Link from 'next/link'
import HouetorTeachLogo from '../components/HouetorTeachLogo'
import { UserRole } from '../types/interfaces'

// Feature data
const features = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <rect x="2" y="3" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 19h8M11 16v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: 'Vue mosaïque',
    description: "10 écrans d'élèves visibles simultanément. Un coup d'œil suffit pour détecter qui décroche.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="8" cy="11" r="5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="14" cy="11" r="5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
    title: 'Split view',
    description: "Cliquez sur un élève pour voir son écran et sa webcam côte à côte, sans quitter la session.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 3v4M7 5l2.5 2.5M15 5l-2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M5 14c0-3.3 2.7-6 6-6s6 2.7 6 6v1H5v-1z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M3 15h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: 'Lever la main',
    description: "L'élève lève la main → l'admin reçoit une notification et bascule instantanément sur sa vue.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M11 7v4l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: 'Temps réel',
    description: 'WebRTC via LiveKit. Latence minimale, flux stables, même sur des connexions limitées.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 3C6.58 3 3 6.58 3 11s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 11h18M11 3a13 13 0 010 16M11 3a13 13 0 000 16" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
    title: '100% navigateur',
    description: "Zéro installation. Élèves et enseignants rejoignent depuis n'importe quel navigateur moderne.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M4 17V8l7-4 7 4v9" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="8" y="12" width="6" height="5" rx="1" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
    title: 'Multi-rôles',
    description: "Super Admin, Admin, Élève — chaque rôle dispose de ses permissions exactes, pas plus.",
  },
]

// Target market segments
const segments = [
  { label: 'Répétiteurs indépendants', emoji: '👨‍🏫', description: '1 à 10 élèves, cours particuliers en ligne' },
  { label: 'Petites écoles privées', emoji: '🏫', description: 'Alternative abordable à GoGuardian' },
  { label: 'Marché africain', emoji: '🌍', description: "Bénin, Togo, Sénégal, Côte d'Ivoire" },
  { label: 'Marché global', emoji: '🌐', description: 'Europe, Amérique — répétiteurs en ligne' },
]

export default function LandingPage() {
  void UserRole

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: 'var(--ht-bg)' }}>

      {/* ——— Navbar ——— */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-sm"
        style={{ backgroundColor: 'color-mix(in srgb, var(--ht-bg-nav) 80%, transparent)', borderColor: 'var(--ht-border)' }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <HouetorTeachLogo size="md" />

          <div className="hidden md:flex items-center gap-6 text-sm" style={{ color: 'var(--ht-text-muted)' }}>
            <a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a>
            <a href="#market" className="hover:text-white transition-colors">Pour qui ?</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="text-sm transition-colors hover:text-white"
              style={{ color: 'var(--ht-text-muted)' }}
            >
              Connexion
            </Link>
            <Link
              href="/auth/register"
              className="text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: 'var(--ht-primary)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary-light)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary)')}
            >
              Commencer
            </Link>
          </div>
        </div>
      </nav>

      {/* ——— Hero ——— */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(232,113,74,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(232,113,74,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow */}
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: 'color-mix(in srgb, var(--ht-primary) 8%, transparent)' }}
        />

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 border text-xs font-medium px-3 py-1.5 rounded-full mb-6"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ht-primary) 10%, transparent)',
              borderColor: 'color-mix(in srgb, var(--ht-primary) 20%, transparent)',
              color: 'var(--ht-primary-light)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--ht-primary-light)' }}
            />
            Bêta — Accès anticipé disponible
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            Surveillez 10 élèves<br />
            <span style={{ color: 'var(--ht-primary)' }}>depuis n&apos;importe où</span>
          </h1>

          <p className="text-xl leading-relaxed max-w-2xl mx-auto mb-10" style={{ color: 'var(--ht-text-muted)' }}>
            H.Teach fusionne partage d&apos;écran et webcam dans une seule vue. Votre salle de classe en ligne, sans installation, 100% navigateur.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/auth/register"
              className="text-white font-semibold px-7 py-3 rounded-xl text-base transition-all flex items-center gap-2"
              style={{ backgroundColor: 'var(--ht-primary)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary-light)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary)')}
            >
              Créer un compte gratuit
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link
              href="/auth/login"
              className="font-medium px-7 py-3 rounded-xl border text-base transition-colors"
              style={{ color: 'var(--ht-text)', borderColor: 'var(--ht-border)' }}
            >
              Se connecter
            </Link>
          </div>

          <p className="text-sm mt-6" style={{ color: 'var(--ht-text-dim)' }}>
            3 élèves gratuits · Débloquez jusqu&apos;à 10 pour 300 FCFA par session
          </p>
        </div>
      </section>

      {/* ——— Mosaic preview ——— */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <div
            className="border rounded-2xl overflow-hidden shadow-2xl"
            style={{ backgroundColor: 'var(--ht-bg-card)', borderColor: 'var(--ht-border)' }}
          >
            {/* Browser chrome */}
            <div
              className="flex items-center gap-2 px-4 py-3 border-b"
              style={{ backgroundColor: 'color-mix(in srgb, var(--ht-border) 30%, transparent)', borderColor: 'var(--ht-border)' }}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--ht-border)' }} />
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--ht-border)' }} />
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--ht-border)' }} />
              <div
                className="flex-1 mx-4 rounded px-3 py-0.5 text-xs max-w-xs"
                style={{ backgroundColor: 'color-mix(in srgb, var(--ht-border) 50%, transparent)', color: 'var(--ht-text-dim)' }}
              >
                h.teach/admin/session/live
              </div>
            </div>

            {/* Mosaic grid */}
            <div className="p-4 grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-video rounded-lg border flex flex-col items-center justify-center gap-1 relative overflow-hidden"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--ht-border) 40%, var(--ht-bg))', borderColor: 'var(--ht-border)' }}
                >
                  <div className="absolute inset-0 opacity-20">
                    <div className="h-2 rounded mx-2 mt-2" style={{ backgroundColor: 'color-mix(in srgb, var(--ht-primary) 40%, transparent)' }} />
                    <div className="h-1.5 rounded mx-2 mt-1.5 w-3/4" style={{ backgroundColor: 'color-mix(in srgb, var(--ht-text-dim) 40%, transparent)' }} />
                    <div className="h-1.5 rounded mx-2 mt-1 w-1/2" style={{ backgroundColor: 'color-mix(in srgb, var(--ht-text-dim) 40%, transparent)' }} />
                  </div>
                  {(i === 2 || i === 7) && (
                    <div className="absolute top-1 right-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center">
                      <span className="text-[8px]">✋</span>
                    </div>
                  )}
                  <div className="absolute bottom-1 left-1 flex items-center gap-0.5">
                    <span className="w-1 h-1 bg-[#3AF24B] rounded-full animate-pulse" />
                  </div>
                  <p className="relative text-[8px] font-medium" style={{ color: 'var(--ht-text-dim)' }}>
                    Élève {i + 1}
                  </p>
                </div>
              ))}
            </div>

            {/* Status bar */}
            <div
              className="px-4 py-2 border-t flex items-center justify-between"
              style={{ backgroundColor: 'color-mix(in srgb, var(--ht-border) 20%, transparent)', borderColor: 'var(--ht-border)' }}
            >
              <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--ht-text-dim)' }}>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#3AF24B] rounded-full" />
                  10 connectés
                </span>
                <span>2 mains levées</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>Session en direct</span>
            </div>
          </div>
        </div>
      </section>

      {/* ——— Features ——— */}
      <section id="features" className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">Tout ce qu&apos;il vous faut</h2>
            <p className="text-lg" style={{ color: 'var(--ht-text-muted)' }}>Conçu pour les enseignants qui donnent cours en ligne.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, i) => (
              <div
                key={i}
                className="border rounded-xl p-6 transition-colors"
                style={{ backgroundColor: 'var(--ht-bg-card)', borderColor: 'var(--ht-border)', color: 'var(--ht-primary)' }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--ht-primary) 10%, transparent)',
                    color: 'var(--ht-primary)',
                  }}
                >
                  {feature.icon}
                </div>
                <h3 className="text-white font-semibold text-base mb-2">{feature.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ht-text-muted)' }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— Comparison ——— */}
      <section className="px-6 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">Pourquoi pas Zoom ou GoGuardian ?</h2>
            <p style={{ color: 'var(--ht-text-muted)' }}>Aucun outil n&apos;a résolu les deux problèmes à la fois. Jusqu&apos;à maintenant.</p>
          </div>

          <div className="border rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--ht-bg-card)', borderColor: 'var(--ht-border)' }}>
            <div className="grid grid-cols-4 text-sm font-medium border-b" style={{ color: 'var(--ht-text-muted)', borderColor: 'var(--ht-border)' }}>
              <div className="p-4">Fonctionnalité</div>
              <div className="p-4 text-center">Zoom</div>
              <div className="p-4 text-center">GoGuardian</div>
              <div className="p-4 text-center" style={{ color: 'var(--ht-primary)' }}>HOUETOR TEACH</div>
            </div>

            {[
              { label: "Vue webcam", zoom: true, gg: false, cl: true },
              { label: "Partage d'écran élève", zoom: false, gg: true, cl: true },
              { label: 'Vue mosaïque 10 élèves', zoom: false, gg: true, cl: true },
              { label: 'Split screen webcam + écran', zoom: false, gg: false, cl: true },
              { label: 'Lever la main interactif', zoom: true, gg: false, cl: true },
              { label: 'Zéro installation', zoom: false, gg: false, cl: true },
              { label: 'Accessible Afrique / mobile', zoom: false, gg: false, cl: true },
            ].map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-4 text-sm border-b"
                style={{
                  borderColor: 'var(--ht-border)',
                  backgroundColor: i % 2 === 0 ? 'var(--ht-bg-card)' : 'color-mix(in srgb, var(--ht-border) 15%, transparent)',
                }}
              >
                <div className="p-4" style={{ color: 'var(--ht-text)' }}>{row.label}</div>
                <div className="p-4 text-center">{row.zoom ? '✅' : '❌'}</div>
                <div className="p-4 text-center">{row.gg ? '✅' : '❌'}</div>
                <div className="p-4 text-center">{row.cl ? '✅' : '❌'}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— Market segments ——— */}
      <section id="market" className="px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">Fait pour vous</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {segments.map((seg, i) => (
              <div
                key={i}
                className="border rounded-xl p-5 flex items-start gap-4 transition-colors"
                style={{ backgroundColor: 'var(--ht-bg-card)', borderColor: 'var(--ht-border)' }}
              >
                <span className="text-3xl">{seg.emoji}</span>
                <div>
                  <h3 className="text-white font-semibold text-base mb-1">{seg.label}</h3>
                  <p className="text-sm" style={{ color: 'var(--ht-text-muted)' }}>{seg.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— CTA final ——— */}
      <section className="px-6 pb-24">
        <div className="max-w-2xl mx-auto text-center">
          <div
            className="border rounded-2xl p-12"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ht-primary) 8%, transparent)',
              borderColor: 'color-mix(in srgb, var(--ht-primary) 20%, transparent)',
            }}
          >
            <h2 className="text-3xl font-bold text-white mb-3">Prêt à essayer ?</h2>
            <p className="mb-8" style={{ color: 'var(--ht-text-muted)' }}>
              3 élèves gratuits. Débloquez jusqu&apos;à 10 pour 300 FCFA par session.
            </p>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 text-white font-semibold px-8 py-3.5 rounded-xl text-base transition-all"
              style={{ backgroundColor: 'var(--ht-primary)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary-light)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary)')}
            >
              Créer mon compte
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ——— Footer ——— */}
      <footer className="border-t px-6 py-8" style={{ borderColor: 'var(--ht-border)' }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HouetorTeachLogo size="sm" />
            <span className="text-sm" style={{ color: 'var(--ht-text-dim)' }}>© 2026</span>
          </div>
          <div className="flex items-center gap-6 text-sm" style={{ color: 'var(--ht-text-dim)' }}>
            <Link href="/auth/login" className="hover:text-white transition-colors">Connexion</Link>
            <Link href="/auth/register" className="hover:text-white transition-colors">Inscription</Link>
          </div>
        </div>
      </footer>

    </div>
  )
}