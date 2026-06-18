import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function UpdatePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') {
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return }
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.updateUser({ password })
    if (error) { setError(error.message); setLoading(false); return }
    setDone(true)
    setLoading(false)
    setTimeout(() => router.push('/auth/login'), 2000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #E8714A 0%, transparent 50%), radial-gradient(circle at 80% 20%, #E8714A 0%, transparent 40%)',
        }} />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <HouetorTeachLogo size="lg" />
        </div>
        <div className="rounded-2xl p-8 shadow-2xl" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
          {done ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'color-mix(in srgb, #10b981 10%, transparent)' }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <path d="M6 14l6 6 10-10" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="text-white font-semibold text-lg mb-1">Mot de passe mis à jour !</h2>
              <p className="text-sm" style={{ color: 'var(--ht-text-muted)' }}>Redirection vers la connexion…</p>
            </div>
          ) : (
            <>
              <h1 className="font-semibold text-xl mb-2" style={{ color: 'var(--ht-text)' }}>Nouveau mot de passe</h1>
              <p className="text-sm mb-6" style={{ color: 'var(--ht-text-muted)' }}>Choisissez un mot de passe sécurisé (8 caractères minimum).</p>
              {error && (
                <div className="rounded-lg px-4 py-3 mb-5 text-sm" style={{ backgroundColor: 'rgba(232,113,74,0.1)', border: '1px solid rgba(232,113,74,0.2)', color: '#E8714A' }}>
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text-muted)' }}>Nouveau mot de passe</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="8 caractères minimum" required
                    className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                    style={{ backgroundColor: 'var(--ht-bg)', border: '1px solid var(--ht-border)', color: 'var(--ht-text)' }} />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full font-medium rounded-lg py-2.5 text-sm transition-all mt-2"
                  style={{ backgroundColor: loading ? 'var(--ht-border)' : 'var(--ht-primary)', color: loading ? 'var(--ht-text-muted)' : 'white' }}>
                  {loading ? 'Mise à jour...' : 'Mettre à jour'}
                </button>
              </form>
            </>
          )}
        </div>
        <p className="text-center text-sm mt-5" style={{ color: 'var(--ht-text-dim)' }}>
          <Link href="/auth/login" style={{ color: 'var(--ht-primary)' }}>Retour à la connexion</Link>
        </p>
      </div>
    </div>
  )
}
