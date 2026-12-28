// pages/index.tsx
// H.Teach — VOID NEON Landing
// Néon cyan/magenta/jaune, verre, typographie Orbitron, animations

import Link from 'next/link'
import HouetorTeachLogo from '../components/HouetorTeachLogo'
import Navbar from '../components/Navbar'

const features = [
  {
    title: 'MOSAÏQUE 10 ÉCRANS',
    desc: 'Tous les élèves en simultané. Détection instantanée du décrochage.',
    color: 'cyan',
  },
  {
    title: 'SPLIT VIEW',
    desc: 'Écran + webcam d’un élève, côte à côte, sans quitter la session.',
    color: 'magenta',
  },
  {
    title: 'LEVER LA MAIN',
    desc: 'Notification immédiate à l’enseignant, bascule automatique.',
    color: 'yellow',
  },
  {
    title: 'WEBRTC TEMPS RÉEL',
    desc: 'LiveKit. Latence minimale, même sur connexions limitées.',
    color: 'cyan',
  },
  {
    title: '100% NAVIGATEUR',
    desc: 'Zéro installation. Rejoins depuis n’importe quel navigateur.',
    color: 'magenta',
  },
  {
    title: 'MULTI-RÔLES',
    desc: 'Super Admin, Admin, Élève. Permissions exactes, rien de plus.',
    color: 'yellow',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen relative">
      {/* Fond néant + grille */}
      <div className="void-grid" />
      {/* Néon de fond animé */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 30%, rgba(0,243,255,0.15) 0%, transparent 40%), ' +
            'radial-gradient(circle at 80% 70%, rgba(191,0,255,0.1) 0%, transparent 40%), ' +
            'radial-gradient(circle at 50% 50%, rgba(249,255,0,0.05) 0%, transparent 50%)',
        }}
      />

      {/* Navbar */}
      <div className="z-40">
        <Navbar />
      </div>

      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center justify-center px-6 pt-20">
        <div className="text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border border-cyan-500/30 mb-8 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#00f3ff] box-shadow-[0_0_8px_#00f3ff]" />
            <span className="text-[10px] font-black tracking-widest uppercase text-[#00f3ff]">
              Bêta ouverte — Accès immédiat
            </span>
          </div>

          <h1 className="mb-6 leading-[1]">
            <span className="block void-text-cyan text-shadow-[0_0_20px_rgba(0,243,255,0.6)]">
              SURVEILLE
            </span>
            <span className="block void-text-magenta text-shadow-[0_0_20px_rgba(191,0,255,0.6)]">
              10 ÉLÈVES
            </span>
            <span className="block void-text-yellow text-shadow-[0_0_20px_rgba(249,255,0,0.6)]">
              EN TEMPS RÉEL
            </span>
          </h1>

          <p className="text-lg void-text-muted mb-10 max-w-2xl mx-auto leading-relaxed">
            H.Teach redéfinit la classe en ligne. Mosaïque d’élèves, partage d’écran,
            webcam, lever de main — sans installation, 100% navigateur.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/register"
              className="void-btn text-base px-8 py-4"
            >
              Créer mon compte
            </Link>
            <Link
              href="/auth/login"
              className="void-btn-ghost text-base px-8 py-4"
            >
              Se connecter
            </Link>
          </div>

          <p className="mt-8 text-[10px] void-text-dim tracking-widest uppercase">
            3 élèves gratuits · Débloque jusqu’à 10 pour 300 FCFA par session
          </p>
        </div>

        {/* Glow derrière le hero */}
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-[120px]"
          style={{ background: 'rgba(0,243,255,0.2)', opacity: 0.4 }}
        />
        <div
          className="absolute -bottom-20 right-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full blur-[100px]"
          style={{ background: 'rgba(191,0,255,0.15)', opacity: 0.4 }}
        />
      </section>

      {/* Features grid */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="void-neon-text text-3xl">Fonctionnalités</h2>
            <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#00f3ff] to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="void-card void-scan p-8 group"
                style={{ borderColor: feature.color === 'cyan' ? 'rgba(0,243,255,0.3)' : feature.color === 'magenta' ? 'rgba(191,0,255,0.3)' : 'rgba(249,255,0,0.3)' }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-6"
                  style={{
                    background: feature.color === 'cyan' ? 'rgba(0,243,255,0.1)' : feature.color === 'magenta' ? 'rgba(191,0,255,0.1)' : 'rgba(249,255,0,0.1)',
                    border: `1px solid ${feature.color === 'cyan' ? 'rgba(0,243,255,0.3)' : feature.color === 'magenta' ? 'rgba(191,0,255,0.3)' : 'rgba(249,255,0,0.3)'}`,
                    color: feature.color === 'cyan' ? '#00f3ff' : feature.color === 'magenta' ? '#bf00ff' : '#f9ff00',
                    boxShadow: feature.color === 'cyan' ? '0 0 15px rgba(0,243,255,0.3)' : feature.color === 'magenta' ? '0 0 15px rgba(191,0,255,0.3)' : '0 0 15px rgba(249,255,0,0.3)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {feature.color === 'cyan' && (
                      <>
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <path d="M8 21h8M12 17v4" />
                      </>
                    )}
                    {feature.color === 'magenta' && (
                      <>
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 8v4l3 3" />
                      </>
                    )}
                    {feature.color === 'yellow' && (
                      <>
                        <path d="M12 2L2 7l10 5 10-5L12 2zM12 17l-5-5 5-5 5 5-5 5z" />
                      </>
                    )}
                  </svg>
                </div>
                <h3 className="text-lg font-black uppercase mb-3 void-text-ink tracking-tight">{feature.title}</h3>
                <p className="text-sm void-text-muted leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-6 pb-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="void-card p-12 mb-8 border-[#00f3ff]/30">
            <h2 className="text-3xl font-black uppercase mb-4 void-neon-text">Prêt à enseigner ?</h2>
            <p className="text-lg void-text-muted mb-8 leading-relaxed">
              Crée ta première session en moins de 30 secondes. Aucun téléchargement.
            </p>
            <Link
              href="/auth/register"
              className="void-btn-yellow px-10 py-4 text-lg"
            >
              Commencer maintenant
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HouetorTeachLogo size="sm" showText />
          </div>
          <div className="text-[10px] void-text-dim tracking-widest uppercase">
            HOUETOR 2026 · VOID NEON EDITION
          </div>
        </div>
      </footer>
    </div>
  )
}
