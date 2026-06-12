// pages/auth/register.tsx
// Registration page for HOUETOR TEACH — creates user in Supabase Auth with role metadata

import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'
import { UserRole } from '../../types/interfaces'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface RegisterForm {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  role: UserRole
}

export default function RegisterPage() {
  const router = useRouter()

  const [form, setForm] = useState<RegisterForm>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: UserRole.STUDENT,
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

    if (!form.fullName.trim()) { setError('Veuillez entrer votre nom complet.'); return }
    if (!form.email.trim()) { setError('Veuillez entrer une adresse email.'); return }
    if (form.password.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return }
    if (form.password !== form.confirmPassword) { setError('Les mots de passe ne correspondent pas.'); return }

    setLoading(true)

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.fullName.trim(),
            role: form.role,
          },
        },
      })

      if (signUpError) throw signUpError

      setSuccess(true)
      setTimeout(() => { router.push('/auth/login') }, 2000)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Une erreur est survenue.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--ht-bg)' }}>

      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,113,74,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(232,113,74,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-3">
            <HouetorTeachLogo size="lg" />
          </div>
          <p className="text-sm" style={{ color: 'var(--ht-text-muted)' }}>Créez votre compte pour commencer</p>
        </div>

        {/* Card */}
        <div className="border rounded-2xl p-8 shadow-2xl" style={{ backgroundColor: 'var(--ht-bg-card)', borderColor: 'var(--ht-border)' }}>

          {success ? (
            <div className="text-center py-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'color-mix(in srgb, #10b981 10%, transparent)' }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <path d="M6 14l6 6 10-10" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="text-white font-semibold text-lg mb-1">Compte créé !</h2>
              <p className="text-sm" style={{ color: 'var(--ht-text-muted)' }}>Redirection vers la connexion…</p>
            </div>
          ) : (
            <>
              <h1 className="text-white font-semibold text-xl mb-6">Créer un compte</h1>

              {error && (
                <div
                  className="border rounded-lg px-4 py-3 mb-5 flex items-start gap-3"
                  style={{
                    backgroundColor: 'color-mix(in srgb, #f87171 10%, transparent)',
                    borderColor: 'color-mix(in srgb, #f87171 20%, transparent)',
                  }}
                >
                  <svg className="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke="#f87171" strokeWidth="1.5" />
                    <path d="M8 5v4M8 11v.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <p className="text-sm leading-relaxed" style={{ color: '#f87171' }}>{error}</p>
                </div>
              )}

              {/* Full name */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text)' }}>Nom complet</label>
                <input
                  type="text"
                  placeholder="Jean Dupont"
                  value={form.fullName}
                  onChange={e => handleChange('fullName', e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--ht-bg)',
                    borderColor: 'var(--ht-border)',
                    color: 'var(--ht-text)',
                  }}
                />
              </div>

              {/* Email */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text)' }}>Adresse email</label>
                <input
                  type="email"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--ht-bg)',
                    borderColor: 'var(--ht-border)',
                    color: 'var(--ht-text)',
                  }}
                />
              </div>

              {/* Role selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text)' }}>Rôle</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleChange('role', UserRole.STUDENT)}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all"
                    style={{
                      backgroundColor: form.role === UserRole.STUDENT
                        ? 'color-mix(in srgb, var(--ht-primary) 15%, transparent)'
                        : 'var(--ht-bg)',
                      borderColor: form.role === UserRole.STUDENT ? 'var(--ht-primary)' : 'var(--ht-border)',
                      color: form.role === UserRole.STUDENT ? 'var(--ht-primary-light)' : 'var(--ht-text-muted)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 2L14 5.5V7C14 10.5 11.5 13.5 8 14.5C4.5 13.5 2 10.5 2 7V5.5L8 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                    Élève
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange('role', UserRole.ADMIN)}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all"
                    style={{
                      backgroundColor: form.role === UserRole.ADMIN
                        ? 'color-mix(in srgb, var(--ht-primary) 15%, transparent)'
                        : 'var(--ht-bg)',
                      borderColor: form.role === UserRole.ADMIN ? 'var(--ht-primary)' : 'var(--ht-border)',
                      color: form.role === UserRole.ADMIN ? 'var(--ht-primary-light)' : 'var(--ht-text-muted)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                    Enseignant
                  </button>
                </div>
              </div>

              {/* Password */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text)' }}>Mot de passe</label>
                <input
                  type="password"
                  placeholder="8 caractères minimum"
                  value={form.password}
                  onChange={e => handleChange('password', e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--ht-bg)',
                    borderColor: 'var(--ht-border)',
                    color: 'var(--ht-text)',
                  }}
                />
              </div>

              {/* Confirm password */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--ht-text)' }}>Confirmer le mot de passe</label>
                <input
                  type="password"
                  placeholder="Répétez le mot de passe"
                  value={form.confirmPassword}
                  onChange={e => handleChange('confirmPassword', e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--ht-bg)',
                    borderColor: 'var(--ht-border)',
                    color: 'var(--ht-text)',
                  }}
                />
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: 'var(--ht-primary)' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = 'var(--ht-primary-light)' }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--ht-primary)' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="white" strokeWidth="2" strokeDasharray="20 18" />
                    </svg>
                    Création en cours…
                  </>
                ) : (
                  'Créer mon compte'
                )}
              </button>
            </>
          )}
        </div>

        {!success && (
          <p className="text-center text-sm mt-5" style={{ color: 'var(--ht-text-dim)' }}>
            Déjà un compte ?{' '}
            <Link href="/auth/login" className="transition-colors hover:opacity-80" style={{ color: 'var(--ht-primary)' }}>
              Se connecter
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}