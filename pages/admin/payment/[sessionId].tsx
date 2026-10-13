import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../../lib/supabase/client'
import { Profile } from '../../../types/interfaces'
import Navbar from '../../../components/Navbar'

const METHODS = [
  { id: 'orange', label: 'Orange Money', icon: '📱' },
  { id: 'mtn', label: 'MTN Mobile Money', icon: '📲' },
  { id: 'moov', label: 'Moov Money', icon: '📞' },
  { id: 'wave', label: 'Wave', icon: '🌊' },
]

export default function PaymentPage() {
  const router = useRouter()
  const { sessionId } = router.query
  const [profile, setProfile] = useState<Profile | null>(null)
  const [sessionTitle, setSessionTitle] = useState('')
  const [method, setMethod] = useState('')
  const [step, setStep] = useState<'loading' | 'choose' | 'confirm' | 'sending' | 'done' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    if (!sessionId) return
    const init = async () => {
      const { data: { session: authSession } } = await supabase.auth.getSession()
      if (!authSession) { router.push('/auth/login'); return }

      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', authSession.user.id).single()
      if (!profileData) { router.push('/auth/login'); return }
      setProfile({
        id: profileData.id,
        email: profileData.email,
        fullName: profileData.full_name,
        role: profileData.role,
        avatarUrl: profileData.avatar_url,
        createdAt: new Date(profileData.created_at),
      })

      const { data: sessionData } = await supabase.from('sessions').select('title, paid').eq('id', sessionId).single()
      if (!sessionData) { setErrorMsg('Session introuvable.'); setStep('error'); return }
      if (sessionData.paid) { setStep('done'); return }
      setSessionTitle(sessionData.title)
      setStep('choose')
    }
    init()
  }, [sessionId, router])

  const handlePay = async () => {
    if (!method || !phone.trim()) return
    setStep('sending')

    // Simulate payment confirmation
    const accessToken = (await supabase.auth.getSession()).data.session?.access_token
    const res = await fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ sessionId, method, phone: phone.trim() }),
    })
    if (!res.ok) {
      const { error } = await res.json()
      setErrorMsg(error || 'Échec du paiement.')
      setStep('error')
      return
    }
    setStep('done')
  }

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div className="flex items-center gap-3" style={{ color: 'var(--ht-text-muted)' }}>
        <svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="8" stroke="#E8714A" strokeWidth="2" strokeDasharray="25 20" />
        </svg>
        Chargement...
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}>
      <Navbar profile={profile} currentPage="sessions" />
      <main className="max-w-lg mx-auto px-6 py-12">
        <Link href="/admin/sessions" className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity opacity-70 hover:opacity-100"
          style={{ color: 'var(--ht-text-muted)' }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9 3l-4 4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Retour aux sessions
        </Link>

        {step === 'loading' && (
          <div className="text-center py-16">
            <p style={{ color: 'var(--ht-text-muted)' }}>Chargement...</p>
          </div>
        )}

        {step === 'error' && (
          <div className="rounded-xl px-6 py-4" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <p className="text-sm" style={{ color: '#f87171' }}>{errorMsg}</p>
          </div>
        )}

        {step === 'done' && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ backgroundColor: 'rgba(58,242,75,0.1)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4 10-10" stroke="#3AF24B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Session débloquée !</h2>
            <p className="text-sm mb-8" style={{ color: 'var(--ht-text-muted)' }}>
              Les élèves peuvent désormais rejoindre jusqu&apos;à 10 participants.
            </p>
            <Link href={`/admin/session/${sessionId}`}
              className="inline-block text-sm font-medium px-6 py-2.5 rounded-lg transition-all"
              style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}>
              Accéder à la session →
            </Link>
          </div>
        )}

        {step === 'choose' && (
          <div>
            <h1 className="text-xl font-bold mb-1">Débloquer la session</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--ht-text-muted)' }}>
              "{sessionTitle}" — Passez de 3 à 10 élèves
            </p>

            <div className="rounded-xl p-6 mb-8 text-center" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
              <p className="text-xs mb-1" style={{ color: 'var(--ht-text-muted)' }}>Tarif unique par session</p>
              <p className="text-4xl font-bold" style={{ color: 'var(--ht-text)' }}>300 FCFA</p>
            </div>

            <p className="text-sm font-medium mb-3">Choisissez un moyen de paiement</p>
            <div className="flex flex-col gap-2 mb-6">
              {METHODS.map(m => (
                <button key={m.id} onClick={() => setMethod(m.id)}
                  className="flex items-center gap-3 text-sm w-full px-4 py-3 rounded-xl transition-all text-left"
                  style={{
                    backgroundColor: method === m.id ? 'rgba(232,113,74,0.1)' : 'var(--ht-bg-card)',
                    border: method === m.id ? '1px solid var(--ht-primary)' : '1px solid var(--ht-border)',
                    color: 'var(--ht-text)',
                  }}>
                  <span className="text-lg">{m.icon}</span>
                  <span>{m.label}</span>
                  {method === m.id && (
                    <svg className="ml-auto" width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="5" fill="#E8714A" />
                    </svg>
                  )}
                </button>
              ))}
            </div>

            {method && (
              <div>
                <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ht-text-muted)' }}>
                  Numéro de téléphone
                </label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="Ex: 07 01 23 45 67"
                  className="w-full text-sm rounded-xl px-4 py-2.5 mb-6 focus:outline-none"
                  style={{
                    backgroundColor: 'var(--ht-bg-card)',
                    border: '1px solid var(--ht-border)',
                    color: 'var(--ht-text)',
                  }} />
                <button onClick={handlePay} disabled={!phone.trim()}
                  className="w-full text-sm font-medium py-3 rounded-xl transition-all disabled:opacity-50"
                  style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}>
                  Payer 300 FCFA
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'sending' && (
          <div className="text-center py-16">
            <svg className="animate-spin mx-auto mb-4" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="12" stroke="#E8714A" strokeWidth="3" strokeDasharray="40 30" />
            </svg>
            <p style={{ color: 'var(--ht-text-muted)' }}>Confirmation du paiement...</p>
          </div>
        )}
      </main>
    </div>
  )
}
