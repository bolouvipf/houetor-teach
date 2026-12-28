// pages/admin/dashboard.tsx
// H.Teach — Admin Dashboard VOID NEON

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import { UserRole, Profile, Session, Participant, HandRaiseEvent } from '../../types/interfaces'
import StudentGrid from '../../components/StudentGrid'
import Navbar from '../../components/Navbar'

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
      try {
        const sessionsQuery = supabase.from('sessions').select('*').order('created_at', { ascending: false })
        const { data: sessionsData, error: sessionsError } =
          profile.role === UserRole.SUPER_ADMIN
            ? await sessionsQuery
            : await sessionsQuery.contains('admin_ids', [profile.id])
        if (sessionsError) throw sessionsError

        const sessionIds = (sessionsData ?? []).map((s: Record<string, unknown>) => s.id)

        const { data: participantsData } = sessionIds.length > 0
          ? await supabase.from('participants').select('*').in('session_id', sessionIds)
          : { data: [] }

        const { data: handRaisesData } = sessionIds.length > 0
          ? await supabase.from('hand_raise_events').select('*').in('session_id', sessionIds).eq('resolved_status', 'pending').order('timestamp', { ascending: false })
          : { data: [] }

        const mappedParticipants: Participant[] = (participantsData ?? []).map(
          (p: Record<string, unknown>) => ({
            id: p.id as string, sessionId: p.session_id as string, userId: p.user_id as string,
            role: p.role as UserRole, handRaised: p.hand_raised as boolean,
            screenActive: p.screen_active as boolean, webcamActive: p.webcam_active as boolean,
            joinedAt: new Date(p.joined_at as string),
          })
        )

        const mappedHandRaises: HandRaiseEvent[] = (handRaisesData ?? []).map(
          (h: Record<string, unknown>) => ({
            participantId: h.participant_id as string, sessionId: h.session_id as string,
            timestamp: new Date(h.timestamp as string), resolvedStatus: h.resolved_status as 'resolved' | 'pending',
          })
        )

        const enriched: SessionWithStats[] = (sessionsData ?? []).map(
          (s: Record<string, unknown>) => {
            const sessionParticipants = mappedParticipants.filter(p => p.sessionId === s.id)
            const pendingHandRaises = mappedHandRaises.filter(h => h.sessionId === s.id).length
            return {
              id: s.id as string, title: s.title as string,
              createdBy: { id: s.created_by as string } as Profile,
              adminIds: (s.admin_ids as string[]) ?? [],
              status: s.status as 'active' | 'completed',
              maxStudents: s.max_students as number,
              paid: s.paid as boolean,
              createdAt: new Date(s.created_at as string),
              participantCount: sessionParticipants.length,
              pendingHandRaises,
            }
          }
        )

        setSessions(enriched)
        setParticipants(mappedParticipants)
        setHandRaises(mappedHandRaises)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Erreur de chargement.')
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

  const activeSessions = sessions.filter(s => s.status === 'active')
  const totalPendingHandRaises = handRaises.length

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#020205' }}>
        <div className="void-loader" />
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#020205', color: '#ffffff' }}>
      <Navbar profile={profile} currentPage="dashboard" />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight void-neon-text mb-1">Dashboard</h1>
            <p className="text-sm void-text-muted">Bonjour, {profile.fullName.split(' ')[0]}</p>
          </div>
          <Link
            href="/admin/sessions"
            className="void-btn text-sm px-6 py-3"
          >
            Nouvelle session
          </Link>
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 mb-8 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard label="SESSIONS ACTIVES" value={activeSessions.length} color="cyan" icon="circle" />
          <StatCard label="TOTAL SESSIONS" value={sessions.length} color="magenta" icon="square" />
          <StatCard label="PARTICIPANTS" value={participants.length} color="yellow" icon="users" />
          <StatCard label="MAINS LEVÉES" value={totalPendingHandRaises} color="yellow" icon="hand" />
        </div>

        {/* Sessions actives */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-black uppercase tracking-tight">Sessions actives</h2>
            <Link href="/admin/sessions" className="text-xs void-text-cyan hover:text-white">Voir toutes →</Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => (
                <div key={i} className="void-card p-6 animate-pulse">
                  <div className="h-4 w-3/4 bg-[#00f3ff]/10 mb-3 rounded" />
                  <div className="h-3 w-1/3 bg-[#00f3ff]/10 rounded" />
                </div>
              ))}
            </div>
          ) : activeSessions.length === 0 ? (
            <div className="void-card p-16 text-center border-style-dashed">
              <p className="void-text-muted">Aucune session active.</p>
              <Link href="/admin/sessions" className="void-text-cyan hover:text-white">Créer ta première session →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeSessions.map(session => (
                <div key={session.id} className="void-card p-6 group hover:border-cyan-500/50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-base font-black uppercase tracking-tight">{session.title}</h3>
                    <span className="text-[10px] px-2 py-1 rounded border border-[#0aff0a]/30 text-[#0aff0a] bg-[#0aff0a]/10">
                      <span className="w-1.5 h-1.5 bg-[#0aff0a] rounded-full animate-pulse mr-1.5 inline-block" /> Live
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs mb-6 void-text-muted">
                    <span className="flex items-center gap-1.5">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                      </svg>
                      {session.participantCount} / {session.maxStudents}
                    </span>
                    {session.pendingHandRaises > 0 && (
                      <span className="flex items-center gap-1.5 text-[#f9ff00]">✋ {session.pendingHandRaises}</span>
                    )}
                  </div>
                  <Link
                    href={`/admin/session/${session.id}`}
                    className="void-btn-magenta w-full text-xs text-center py-2.5"
                  >
                    Rejoindre
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Student Grid */}
        {activeSessions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-black uppercase tracking-tight">
                Vue élèves — <span className="void-text-muted font-normal">{activeSessions[0].title}</span>
              </h2>
            </div>
            <StudentGrid
              participants={participants.filter(p => p.sessionId === activeSessions[0].id)}
              handRaises={handRaises.filter(h => h.sessionId === activeSessions[0].id)}
              cutWebcam={() => {}}
            />
          </div>
        )}
      </main>
    </div>
  )
}

function StatCard({ label, value, color, icon }: { label: string; value: number; color: 'cyan' | 'magenta' | 'yellow'; icon: string }) {
  const colors = {
    cyan: { border: 'rgba(0,243,255,0.3)', icon: '#00f3ff', glow: '0 0 15px rgba(0,243,255,0.3)' },
    magenta: { border: 'rgba(191,0,255,0.3)', icon: '#bf00ff', glow: '0 0 15px rgba(191,0,255,0.3)' },
    yellow: { border: 'rgba(249,255,0,0.3)', icon: '#f9ff00', glow: '0 0 15px rgba(249,255,0,0.3)' },
  }
  const c = colors[color]
  return (
    <div className="void-card p-6" style={{ borderColor: c.border }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] font-black uppercase tracking-widest void-text-muted">{label}</p>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `rgba(${color === 'cyan' ? '0,243,255' : color === 'magenta' ? '191,0,255' : '249,255,0'}, 0.1)`, border: `1px solid ${c.border}`, color: c.icon, boxShadow: c.glow }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {icon === 'circle' && <circle cx="12" cy="12" r="10" />}
            {icon === 'square' && <rect x="3" y="3" width="18" height="18" rx="2" />}
            {icon === 'users' && (
              <>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </>
            )}
            {icon === 'hand' && <path d="M12 2a7 7 0 0 0-7 7v4a4 4 0 0 0 4 4h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h2a4 4 0 0 0 4-4v-4a7 7 0 0 0-7-7Z" />}
          </svg>
        </div>
      </div>
      <p className="text-3xl font-black void-ink">{value}</p>
    </div>
  )
}
