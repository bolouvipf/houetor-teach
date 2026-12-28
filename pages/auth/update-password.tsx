// pages/auth/update-password.tsx
// H.Teach — Update Password VOID NEON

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
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') { }
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { setError('Mot de passe trop court.'); return }
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.updateUser({ password })
    if (error) { setError(error.message); setLoading(false); return }
    setDone(true)
    setLoading(false)
    setTimeout(() => router.push('/auth/login'), 2000)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#020205' }}>
      <div className="void-grid" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <HouetorTeachLogo size="lg" showText />
        </div>

        <div className="void-glass-raised p-8">
          {done ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4 bg-[#0aff0a]/10 border border-[#0aff0a]/30">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0aff0a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 12l2 2 4-4" />
                </svg>
              </div>
              <h2 className="text-white font-black uppercase mb-1 void-neon-text">Mot de passe mis à jour</h2>
              <p className="text-sm void-text-muted">Redirection…</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-black uppercase mb-2 void-neon-text">Nouveau mot de passe</h1>
              <p className="text-sm void-text-muted mb-6">Choisis un mot de passe sécurisé (8 caractères minimum).</p>
              {error && (
                <div className="rounded-lg px-4 py-3 mb-6 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="void-label">Nouveau mot de passe</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required className="void-input" />
                </div>
                <button type="submit" disabled={loading} className="void-btn w-full">
                  {loading ? <div className="void-loader mx-auto" /> : 'Mettre à jour'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-sm mt-6 void-text-muted">
          <Link href="/auth/login" className="void-text-cyan hover:text-white transition-colors">Retour à la connexion</Link>
        </p>
      </div>
    </div>
  )
}
