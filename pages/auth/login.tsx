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

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError('Email ou mot de passe incorrect.'); setLoading(false); return }

    const role = (data.user?.user_metadata?.role as UserRole) ?? 'student'
    if (role === UserRole.STUDENT) {
      router.push('/admin/sessions')
    } else {
      router.push('/admin/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #E8714A 0%, transparent 50%), radial-gradient(circle at 80% 20%, #E8714A 0%, transparent 40%)',
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <HouetorTeachLogo size="lg" />
          <p className="mt-3 text-sm" style={{ color: 'var(--ht-text-muted)' }}>
            Plateforme de co-learning en temps réel
          </p>
        </div>

        <div className="rounded-2xl p-8 shadow-2xl"
          style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
          <h1 className="font-semibold text-xl mb-6" style={{ color: 'var(--ht-text)' }}>
            Connexion
          </h1>

          {error && (
            <div className="rounded-lg px-4 py-3 mb-5 text-sm"
              style={{ backgroundColor: 'rgba(232,113,74,0.1)', border: '1px solid rgba(232,113,74,0.2)', color: '#E8714A' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text-muted)' }}>
                Adresse email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                required
                className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--ht-bg)',
                  border: '1px solid var(--ht-border)',
                  color: 'var(--ht-text)'
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text-muted)' }}>
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                required
                className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--ht-bg)',
                  border: '1px solid var(--ht-border)',
                  color: 'var(--ht-text)'
                }}
              />
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password" className="text-xs transition-colors" style={{ color: 'var(--ht-text-dim)' }}>
                Mot de passe oublié ?
              </Link>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full font-medium rounded-lg py-2.5 text-sm transition-all mt-2"
              style={{
                backgroundColor: loading ? 'var(--ht-border)' : 'var(--ht-primary)',
                color: loading ? 'var(--ht-text-muted)' : 'white',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-5" style={{ color: 'var(--ht-text-dim)' }}>
          Pas encore de compte ?{' '}
          <Link href="/auth/register"
            className="transition-colors"
            style={{ color: 'var(--ht-primary)' }}>
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </div>
  )
}