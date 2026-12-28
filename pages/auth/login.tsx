// pages/auth/login.tsx
// H.Teach — Login VOID NEON

import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import { UserRole } from '../../types/interfaces'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: supabaseError } = await supabase.auth.signInWithPassword({ email, password })
    if (supabaseError) { setError('Accès refusé.'); setLoading(false); return }

    const role = (data.user?.user_metadata?.role as UserRole) ?? 'student'
    if (role === UserRole.STUDENT) {
      router.push('/admin/sessions')
    } else {
      router.push('/admin/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="void-grid" />
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(0,243,255,0.08) 0%, transparent 35%), ' +
            'radial-gradient(circle at 70% 70%, rgba(191,0,255,0.06) 0%, transparent 35%)',
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <HouetorTeachLogo size="lg" showText />
        </div>

        <div className="void-glass-raised p-8">
          <h1 className="text-xl font-black uppercase mb-2 void-neon-text">Connexion</h1>
          <p className="text-sm void-text-muted mb-6">Accède à ta salle de classe.</p>

          {error && (
            <div className="rounded-lg px-4 py-3 mb-6 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="void-label">Adresse email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                required
                className="void-input"
              />
            </div>

            <div>
              <label className="void-label">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="void-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="void-btn w-full"
            >
              {loading ? <VoidLoader /> : 'Se connecter'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6 void-text-muted">
          Pas encore de compte ?{' '}
          <Link href="/auth/register" className="void-text-cyan hover:text-white transition-colors">
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  )
}

function VoidLoader() {
  return (
    <div className="void-loader mx-auto" />
  )
}
