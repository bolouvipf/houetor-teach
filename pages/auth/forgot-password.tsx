// pages/auth/forgot-password.tsx
// H.Teach — Forgot Password VOID NEON

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + '/auth/update-password',
    })
    if (error) { setError(error.message); setLoading(false); return }
    setSent(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#020205' }}>
      <div className="void-grid" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <HouetorTeachLogo size="lg" showText />
        </div>

        <div className="void-glass-raised p-8">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4 bg-[#0aff0a]/10 border border-[#0aff0a]/30">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0aff0a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 12l2 2 4-4" />
                </svg>
              </div>
              <h2 className="text-white font-black uppercase mb-1 void-neon-text">Email envoyé</h2>
              <p className="text-sm void-text-muted">Vérifie ta boîte mail.</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-black uppercase mb-2 void-neon-text">Mot de passe oublié</h1>
              <p className="text-sm void-text-muted mb-6">Saisis ton email pour réinitialiser.</p>
              {error && (
                <div className="rounded-lg px-4 py-3 mb-6 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="void-label">Adresse email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" required className="void-input" />
                </div>
                <button type="submit" disabled={loading} className="void-btn w-full">
                  {loading ? <div className="void-loader mx-auto" /> : 'Envoyer le lien'}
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
