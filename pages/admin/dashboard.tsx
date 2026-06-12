// pages/admin/dashboard.tsx
// Admin dashboard — lists sessions, participants, pending hand raises
// Data fetched directly from Supabase (no /api/ route needed)

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { UserRole, Profile, Session, Participant, HandRaiseEvent } from '../../types/interfaces'
import StudentGrid from '../../components/StudentGrid'
import Navbar from '../../components/Navbar'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface SessionWithStats extends Session {
  participantCount: number
  pendingHandRaises: number
}

export default function DashboardPage() {
  const router = useRouter()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [sessions, setSessions] = useState<SessionWithStats[]>([])
  const [participants, setParticipants] = useState<Participant[]>([])
  const [handRaises, setHandRaises] = useState<HandRaiseEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/auth/login'); return }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles').select('*').eq('id', session.user.id).single()

      if (profileError || !profileData) { router.push('/auth/login'); return }

      const role = profileData.role as UserRole
      if (role !== UserRole.ADMIN && role !== UserRole.SUPER_ADMIN) {
        router.push('/student/view'); return
      }

      setProfile({
        id: profileData.id,
        email: profileData.email,
        fullName: profileData.full_name,
        role: profileData.role,
        avatarUrl: profileData.avatar_url,
        createdAt: new Date(profileData.created_at),
      })
    }
    checkAuth()
  }, [router])

  useEffect(() => {
    if (!profile) return

    const fetchData = async () => {
      setLoading(true)
      setError(null)

      try {
        const sessionsQuery = supabase
          .from('sessions').select('*').order('created_at', { ascending: false })

        const { data: sessionsData, error: sessionsError } =
          profile.role === UserRole.SUPER_ADMIN
            ? await sessionsQuery
            : await sessionsQuery.contains('admin_ids', [profile.id])

        if (sessionsError) throw sessionsError

        const sessionIds = (sessionsData ?? []).map((s: Record<string, unknown>) => s.id)

        const { data: participantsData, error: participantsError } =
          sessionIds.length > 0
            ? await supabase.from('participants').select('*').in('session_id', sessionIds)
            : { data: [], error: null }

        if (participantsError) throw participantsError

        const { data: handRaisesData, error: handRaisesError } =
          sessionIds.length > 0
            ? await supabase.from('hand_raise_events').select('*')
                .in('session_id', sessionIds)
                .eq('resolved_status', 'pending')
                .order('timestamp', { ascending: false })
            : { data: [], error: null }

        if (handRaisesError) throw handRaisesError

        const mappedParticipants: Participant[] = (participantsData ?? []).map(
          (p: Record<string, unknown>) => ({
            id: p.id as string,
            sessionId: p.session_id as string,
            userId: p.user_id as string,
            role: p.role as UserRole,
            handRaised: p.hand_raised as boolean,
            screenActive: p.screen_active as boolean,
            webcamActive: p.webcam_active as boolean,
            joinedAt: new Date(p.joined_at as string),
          })
        )

        const mappedHandRaises: HandRaiseEvent[] = (handRaisesData ?? []).map(
          (h: Record<string, unknown>) => ({
            participantId: h.participant_id as string,
            sessionId: h.session_id as string,
            timestamp: new Date(h.timestamp as string),
            resolvedStatus: h.resolved_status as 'resolved' | 'pending',
          })
        )

        const enrichedSessions: SessionWithStats[] = (sessionsData ?? []).map(
          (s: Record<string, unknown>) => {
            const sessionParticipants = mappedParticipants.filter(p => p.sessionId === s.id)
            const pendingHandRaises = mappedHandRaises.filter(h => h.sessionId === s.id).length
            return {
              id: s.id as string,
              title: s.title as string,
              createdBy: { id: s.created_by as string } as Profile,
              adminIds: (s.admin_ids as string[]) ?? [],
              status: s.status as 'active' | 'completed',
              maxStudents: s.max_students as number,
              createdAt: new Date(s.created_at as string),
              participantCount: sessionParticipants.length,
              pendingHandRaises,
            }
          }
        )

        setSessions(enrichedSessions)
        setParticipants(mappedParticipants)
        setHandRaises(mappedHandRaises)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erreur lors du chargement.'
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [profile])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const handleCutWebcam = (participantId: string) => {
    console.log(`[TODO] Cut webcam for participant: ${participantId}`)
  }

  const activeSessions = sessions.filter(s => s.status === 'active')
  const totalPendingHandRaises = handRaises.length

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg)' }}>
        <div className="flex items-center gap-3" style={{ color: 'var(--ht-text-muted)' }}>
          <svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="#E8714A" strokeWidth="2" strokeDasharray="25 20" />
          </svg>
          Vérification de l&apos;authentification…
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}>
      <Navbar profile={profile} currentPage="dashboard" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--ht-text)' }}>Dashboard</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--ht-text-muted)' }}>
              Bonjour, {profile.fullName.split(' ')[0]} 👋
            </p>
          </div>
          <Link
            href="/admin/sessions"
            className="text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary-dark)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary)')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Nouvelle session
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl px-4 py-3 mb-6 flex items-center gap-3"
            style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="#f87171" strokeWidth="1.5" />
              <path d="M8 5v4M8 11v.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
          </div>
        )}

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Sessions actives */}
          <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--ht-text-muted)' }}>Sessions actives</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(16,185,129,0.1)' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="3" fill="#10b981" />
                  <circle cx="7" cy="7" r="6" stroke="#10b981" strokeWidth="1.2" opacity="0.3" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--ht-text)' }}>{activeSessions.length}</p>
          </div>

          {/* Total sessions */}
          <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--ht-text-muted)' }}>Total sessions</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(232,113,74,0.1)' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="3" width="12" height="9" rx="1.5" stroke="#E8714A" strokeWidth="1.4" />
                  <path d="M5 3V2M9 3V2" stroke="#E8714A" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--ht-text)' }}>{sessions.length}</p>
          </div>

          {/* Participants */}
          <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--ht-text-muted)' }}>Participants</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(232,113,74,0.08)' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="5" cy="4" r="2.5" stroke="#E8714A" strokeWidth="1.4" />
                  <path d="M1 12c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="#E8714A" strokeWidth="1.4" strokeLinecap="round" />
                  <circle cx="10" cy="4" r="2" stroke="#E8714A" strokeWidth="1.2" opacity="0.5" />
                  <path d="M12 12c0-1.7-1-3-2.5-3.5" stroke="#E8714A" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--ht-text)' }}>{participants.length}</p>
          </div>

          {/* Mains levées */}
          <div className="rounded-xl p-5" style={{
            backgroundColor: 'var(--ht-bg-card)',
            border: totalPendingHandRaises > 0 ? '1px solid rgba(245,158,11,0.3)' : '1px solid var(--ht-border)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--ht-text-muted)' }}>Mains levées</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: totalPendingHandRaises > 0 ? 'rgba(245,158,11,0.1)' : 'var(--ht-border)' }}>
                <span className="text-sm">✋</span>
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: totalPendingHandRaises > 0 ? '#f59e0b' : 'var(--ht-text)' }}>
              {totalPendingHandRaises}
            </p>
          </div>
        </div>

        {/* Sessions actives */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold" style={{ color: 'var(--ht-text)' }}>Sessions actives</h2>
            <Link href="/admin/sessions" className="text-xs transition-colors" style={{ color: 'var(--ht-primary)' }}>
              Voir toutes →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-xl p-5 animate-pulse" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
                  <div className="h-4 rounded w-2/3 mb-3" style={{ backgroundColor: 'var(--ht-border)' }} />
                  <div className="h-3 rounded w-1/3" style={{ backgroundColor: 'var(--ht-border)' }} />
                </div>
              ))}
            </div>
          ) : activeSessions.length === 0 ? (
            <div className="rounded-xl p-10 text-center" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px dashed var(--ht-border)' }}>
              <p className="text-sm mb-3" style={{ color: 'var(--ht-text-muted)' }}>Aucune session active pour le moment.</p>
              <Link href="/admin/sessions" className="text-sm transition-colors" style={{ color: 'var(--ht-primary)' }}>
                Créer votre première session →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeSessions.map(session => (
                <div key={session.id} className="rounded-xl p-5 transition-colors"
                  style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-sm font-medium leading-tight pr-2" style={{ color: 'var(--ht-text)' }}>
                      {session.title}
                    </h3>
                    <span className="shrink-0 flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
                      <span className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse" />
                      Live
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs mb-4" style={{ color: 'var(--ht-text-muted)' }}>
                    <span className="flex items-center gap-1">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <circle cx="4.5" cy="3.5" r="2" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M1 11c0-1.9 1.6-3.5 3.5-3.5S8 9.1 8 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                      {session.participantCount} / {session.maxStudents}
                    </span>
                    {session.pendingHandRaises > 0 && (
                      <span className="flex items-center gap-1" style={{ color: '#f59e0b' }}>
                        ✋ {session.pendingHandRaises}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/admin/session/${session.id}`}
                    className="block w-full text-center text-xs font-medium py-2 rounded-lg transition-colors"
                    style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
                  >
                    Rejoindre la session
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* StudentGrid */}
        {activeSessions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold" style={{ color: 'var(--ht-text)' }}>
                Vue élèves —{' '}
                <span style={{ color: 'var(--ht-text-muted)', fontWeight: 400 }}>{activeSessions[0].title}</span>
              </h2>
            </div>
            <StudentGrid
              participants={participants.filter(p => p.sessionId === activeSessions[0].id)}
              handRaises={handRaises.filter(h => h.sessionId === activeSessions[0].id)}
              cutWebcam={handleCutWebcam}
            />
          </div>
        )}
      </main>
    </div>
  )
}