// pages/join/[sessionId].tsx
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase/client'
import { UserRole } from '../../types/interfaces'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function JoinPage() {
  const router = useRouter()
  const { sessionId } = router.query
  const [status, setStatus] = useState<'loading' | 'joining' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [sessionTitle, setSessionTitle] = useState('')

  useEffect(() => {
    if (!sessionId) return
    checkAndJoin()
  }, [sessionId])

  const checkAndJoin = async () => {
    setStatus('loading')

    // 1. Check auth
    const { data: { session: authSession } } = await supabase.auth.getSession()
    if (!authSession) {
      router.push('/auth/login?redirect=/join/' + sessionId)
      return
    }

    // 2. Fetch session
    const { data: sessionData, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (sessionError || !sessionData) {
      setErrorMsg('Session introuvable ou expirée.')
      setStatus('error')
      return
    }

    if (sessionData.status !== 'active') {
      setErrorMsg('Cette session est terminée.')
      setStatus('error')
      return
    }

    setSessionTitle(sessionData.title)
    setStatus('joining')

    // 3. Check if already participant
    const { data: existing } = await supabase
      .from('participants')
      .select('id')
      .eq('session_id', sessionId)
      .eq('user_id', authSession.user.id)
      .single()

    if (!existing) {
      // 4. Vérifier la limite avant d'insérer
      const { count } = await supabase
        .from('participants')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId)
        .neq('user_id', authSession.user.id)

      if (count !== null && count >= sessionData.max_students) {
        setErrorMsg("Cette session est complète — le nombre maximum d'élèves est atteint.")
        setStatus('error')
        return
      }

      // 4b. Limite gratuite : 3 élèves max si session non payée
      if (count !== null && count >= 3 && !sessionData.paid) {
        setErrorMsg(
          "Cette session a atteint la limite gratuite de 3 élèves. " +
          "Demandez à l'enseignant de débloquer la session (300 FCFA) depuis son tableau de bord."
        )
        setStatus('error')
        return
      }

      // 5. Insérer le participant
      const { error: insertError } = await supabase
        .from('participants')
        .insert({
          session_id: sessionId,
          user_id: authSession.user.id,
          role: UserRole.STUDENT,
          hand_raised: false,
          screen_active: false,
          webcam_active: false,
        })

      if (insertError) {
        setErrorMsg('Impossible de rejoindre la session.')
        setStatus('error')
        return
      }
    }

    // 6. Redirect to student view
    router.push('/student/view?sessionId=' + sessionId)
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--ht-bg)' }}
    >
      <div className="text-center">
        <div className="mb-8">
          <HouetorTeachLogo size="lg" />
        </div>

        {status === 'loading' && (
          <div>
            <svg className="animate-spin mx-auto mb-4" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="12" stroke="#E8714A" strokeWidth="3" strokeDasharray="40 30" />
            </svg>
            <p style={{ color: 'var(--ht-text-muted)' }} className="text-sm">Vérification de la session...</p>
          </div>
        )}

        {status === 'joining' && (
          <div>
            <svg className="animate-spin mx-auto mb-4" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="12" stroke="#E8714A" strokeWidth="3" strokeDasharray="40 30" />
            </svg>
            <p style={{ color: 'var(--ht-text)' }} className="font-medium mb-1">{sessionTitle}</p>
            <p style={{ color: 'var(--ht-text-muted)' }} className="text-sm">Connexion à la session...</p>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div
              className="rounded-xl px-6 py-4 mb-6"
              style={{ backgroundColor: 'rgba(232,113,74,0.1)', border: '1px solid rgba(232,113,74,0.2)' }}
            >
              <p style={{ color: '#E8714A' }} className="text-sm">{errorMsg}</p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="text-sm px-4 py-2 rounded-lg transition-colors"
              style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
            >
              Retour à l&apos;accueil
            </button>
          </div>
        )}
      </div>
    </div>
  )
}