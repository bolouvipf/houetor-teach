// pages/auth/register.tsx
// H.Teach — Register VOID NEON

import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

interface RegisterForm {
  fullName: string
  email: string
  password: string
  confirmPassword: string
}

export default function RegisterPage() {
  const router = useRouter()

  const [form, setForm] = useState<RegisterForm>({
    fullName: '', email: '', password: '', confirmPassword: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (field: keyof RegisterForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    setError(null)

    if (!form.fullName.trim()) { setError('Nom requis.'); return }
    if (!form.email.trim()) { setError('Email requis.'); return }
    if (form.password.length < 8) { setError('Mot de passe trop court.'); return }
    if (!/[A-Z]/.test(form.password)) { setError('Une majuscule requise.'); return }
    if (!/[0-9]/.test(form.password)) { setError('Un chiffre requis.'); return }
    if (form.password !== form.confirmPassword) { setError('Mots de passe différents.'); return }

    setLoading(true)
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: { data: { full_name: form.fullName.trim(), role: 'student' } },
      })
      if (signUpError) throw signUpError
      setSuccess(true)
      setTimeout(() => router.push('/auth/login'), 2000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur.')
    } finally {
      setLoading(false)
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
          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4 bg-[#0aff0a]/10 border border-[#0aff0a]/30">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0aff0a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 12l2 2 4-4" />
                </svg>
              </div>
              <h2 className="text-white font-black uppercase mb-1 void-neon-text">Compte créé</h2>
              <p className="text-sm void-text-muted">Redirection vers la connexion…</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-black uppercase mb-2 void-neon-text">Créer un compte</h1>
              <p className="text-sm void-text-muted mb-6">Rejoins le réseau H.Teach.</p>

              {error && (
                <div className="rounded-lg px-4 py-3 mb-6 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="mb-5">
                <label className="void-label">Nom complet</label>
                <input type="text" placeholder="Jean Dupont" value={form.fullName} onChange={e => handleChange('fullName', e.target.value)} className="void-input" />
              </div>

              <div className="mb-5">
                <label className="void-label">Adresse email</label>
                <input type="email" placeholder="vous@exemple.com" value={form.email} onChange={e => handleChange('email', e.target.value)} className="void-input" />
              </div>

              <div className="mb-5">
                <label className="void-label">Mot de passe</label>
                <input type="password" placeholder="••••••••" value={form.password} onChange={e => handleChange('password', e.target.value)} className="void-input" />
              </div>

              <div className="mb-7">
                <label className="void-label">Confirmer</label>
                <input type="password" placeholder="••••••••" value={form.confirmPassword} onChange={e => handleChange('confirmPassword', e.target.value)} className="void-input" />
              </div>

              <button onClick={handleSubmit} disabled={loading} className="void-btn w-full">
                {loading ? <div className="void-loader mx-auto" /> : 'Créer mon compte'}
              </button>
            </>
          )}
        </div>

        {!success && (
          <p className="text-center text-sm mt-6 void-text-muted">
            Déjà un compte ?{' '}
            <Link href="/auth/login" className="void-text-cyan hover:text-white transition-colors">
              Se connecter
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
