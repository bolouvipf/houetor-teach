import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../../lib/supabase/client'
import { Room, RoomEvent } from 'livekit-client'
import { UserRole, Profile, Session, Participant, HandRaiseEvent } from '../../../types/interfaces'
import StudentGrid from '../../../components/StudentGrid'
import StudentView from '../../../components/StudentView'
import WebcamView from '../../../components/WebcamView'

export default function LiveSessionPage() {
  const router = useRouter()
  const { id: sessionId } = router.query
  const [session, setSession] = useState<Session | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [handRaises, setHandRaises] = useState<HandRaiseEvent[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null)
  const [livekitConnected, setLivekitConnected] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [profileNames, setProfileNames] = useState<Map<string, string>>(new Map())
  const selectedParticipant = participants.find(p => p.id === selectedParticipantId) ?? null
  const realtimeChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const roomRef = useRef<Room | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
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
        createdAt: new Date(profileData.created_at)
      })
    }
    checkAuth()
  }, [router])

  useEffect(() => {
    if (!profile || !sessionId) return

      const fetchSession = async () => {
        setLoading(true)
        const { data: sessionData, error: sessionError } = await supabase.from('sessions').select('*').eq('id', sessionId).single()
        if (sessionError || !sessionData) { setError('Session introuvable.'); setLoading(false); return }
        if (sessionData.created_by !== profile.id && !(sessionData.admin_ids as string[]).includes(profile.id)) {
          setError("Vous n'êtes pas autorisé à accéder à cette session."); setLoading(false); return
        }
        setSession({
        id: sessionData.id,
        title: sessionData.title,
        createdBy: { id: sessionData.created_by } as Profile,
        adminIds: sessionData.admin_ids ?? [],
        status: sessionData.status,
        maxStudents: sessionData.max_students,
        paid: sessionData.paid,
        createdAt: new Date(sessionData.created_at)
      })
      const { data: participantsData } = await supabase.from('participants').select('*').eq('session_id', sessionId)
      setParticipants((participantsData ?? []).map((p: Record<string, unknown>) => ({
        id: p.id as string,
        sessionId: p.session_id as string,
        userId: p.user_id as string,
        role: p.role as UserRole,
        handRaised: p.hand_raised as boolean,
        screenActive: p.screen_active as boolean,
        webcamActive: p.webcam_active as boolean,
        joinedAt: new Date(p.joined_at as string)
      })))
      const userIds = (participantsData ?? []).map((p: Record<string, unknown>) => p.user_id as string)
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', userIds)
        if (profilesData) {
          const namesMap = new Map<string, string>()
          profilesData.forEach((p: Record<string, unknown>) => {
            namesMap.set(p.id as string, p.full_name as string)
          })
          setProfileNames(namesMap)
        }
      }
      const { data: handRaisesData } = await supabase.from('hand_raise_events').select('*').eq('session_id', sessionId).eq('resolved_status', 'pending').order('timestamp', { ascending: false })
      setHandRaises((handRaisesData ?? []).map((h: Record<string, unknown>) => ({
        participantId: h.participant_id as string,
        sessionId: h.session_id as string,
        timestamp: new Date(h.timestamp as string),
        resolvedStatus: h.resolved_status as 'resolved' | 'pending'
      })))
      setLoading(false)

      // Connecter l'admin à LiveKit en tant qu'observateur
      await connectAdminToLiveKit(profile.id, sessionId as string)
    }

    fetchSession()
    subscribeToRealtime(sessionId as string)

    return () => {
      realtimeChannelRef.current?.unsubscribe()
      roomRef.current?.disconnect()
    }
  }, [profile, sessionId])

  const connectAdminToLiveKit = async (adminId: string, roomId: string) => {
    try {
      const accessToken = (await supabase.auth.getSession()).data.session?.access_token
      const response = await fetch('/api/livekit/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ roomId, participantIdentity: 'admin-' + adminId }),
      })
      if (!response.ok) throw new Error('Token LiveKit introuvable.')
      const { token } = await response.json()
      const room = new Room()
      roomRef.current = room
      room.on(RoomEvent.Connected, () => setLivekitConnected(true))
      room.on(RoomEvent.Disconnected, () => setLivekitConnected(false))
      await room.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token)
    } catch (err) {
      console.error('[LiveKit Admin]', err)
      setError('Connexion LiveKit échouée — les flux vidéo ne seront pas visibles.')
    }
  }

  const subscribeToRealtime = (sid: string) => {
    const channel = supabase
      .channel('session-' + sid)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'participants',
        filter: 'session_id=eq.' + sid
      }, (payload) => {
        const updated = payload.new as Record<string, unknown>
        setParticipants(prev => prev.map(p =>
          p.id === updated.id
            ? { ...p, handRaised: updated.hand_raised as boolean, screenActive: updated.screen_active as boolean, webcamActive: updated.webcam_active as boolean }
            : p
        ))
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'participants',
        filter: 'session_id=eq.' + sid
      }, async (payload) => {
        const p = payload.new as Record<string, unknown>
        const userId = p.user_id as string
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .eq('id', userId)
          .single()
        if (profileData) {
          setProfileNames(prev => new Map(prev).set(userId, profileData.full_name))
        }
        setParticipants(prev => [...prev, {
          id: p.id as string,
          sessionId: p.session_id as string,
          userId,
          role: p.role as UserRole,
          handRaised: p.hand_raised as boolean,
          screenActive: p.screen_active as boolean,
          webcamActive: p.webcam_active as boolean,
          joinedAt: new Date(p.joined_at as string)
        }])
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'hand_raise_events',
        filter: 'session_id=eq.' + sid
      }, (payload) => {
        const h = payload.new as Record<string, unknown>
        setHandRaises(prev => [{
          participantId: h.participant_id as string,
          sessionId: h.session_id as string,
          timestamp: new Date(h.timestamp as string),
          resolvedStatus: h.resolved_status as 'resolved' | 'pending'
        }, ...prev])
        setSelectedParticipantId(h.participant_id as string)
      })
      .subscribe()
    realtimeChannelRef.current = channel
  }

  const resolveHandRaise = async (participantId: string) => {
    await supabase
      .from('hand_raise_events')
      .update({ resolved_status: 'resolved' })
      .eq('participant_id', participantId)
      .eq('session_id', sessionId)
      .eq('resolved_status', 'pending')
    setHandRaises(prev => prev.filter(h => h.participantId !== participantId))
  }

  const toggleMic = async () => {
    if (!roomRef.current) return
    try {
      await roomRef.current.localParticipant.setMicrophoneEnabled(!micActive)
      setMicActive(!micActive)
    } catch (err) {
      console.error('[Mic Admin]', err)
    }
  }

  const handleCutWebcam = async (participantId: string) => {
    if (!sessionId) return
    const participant = participants.find(p => p.id === participantId)
    if (!participant) return
    try {
      const res = await fetch('/api/livekit/mute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: sessionId,
          participantIdentity: participant.userId,
          muted: true,
        }),
      })
      if (!res.ok) throw new Error('Mute API failed')
      setParticipants(prev => prev.map(p =>
        p.id === participantId ? { ...p, webcamActive: false } : p
      ))
    } catch (err) {
      console.error('[Mute webcam]', err)
    }
  }

  if (loading || !profile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div className="flex items-center gap-3" style={{ color: 'var(--ht-text-muted)' }}>
        <svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="8" stroke="#E8714A" strokeWidth="2" strokeDasharray="25 20" />
        </svg>
        Chargement de la session...
      </div>
    </div>
  )

  const pendingHandRaises = handRaises.filter(h => h.resolvedStatus === 'pending')

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}>
      <nav className="sticky top-0 z-40 backdrop-blur-sm" style={{ backgroundColor: 'var(--ht-bg-nav)', borderBottom: '1px solid var(--ht-border)' }}>
        <div className="max-w-full px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" style={{ color: 'var(--ht-text-muted)' }} className="hover:opacity-100 opacity-70 transition-opacity">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M11 4l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div className="w-px h-4" style={{ backgroundColor: 'var(--ht-border)' }} />
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--ht-text)' }}>{session?.title ?? '...'}</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#3AF24B] rounded-full animate-pulse" />
                <span className="text-xs text-[#3AF24B]">Session en direct</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Indicateur LiveKit */}
            <span className="flex items-center gap-1.5 text-xs" style={{ color: livekitConnected ? '#3AF24B' : 'var(--ht-text-dim)' }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: livekitConnected ? '#3AF24B' : 'var(--ht-border)' }} />
              {livekitConnected ? 'Vidéo active' : 'Vidéo hors ligne'}
            </span>
            <button
              onClick={toggleMic}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
              style={{
                backgroundColor: micActive ? 'rgba(232,113,74,0.15)' : 'transparent',
                border: micActive ? '1px solid rgba(232,113,74,0.4)' : '1px solid var(--ht-border)',
                color: micActive ? '#E8714A' : 'var(--ht-text-muted)'
              }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <rect x="5" y="1" width="6" height="9" rx="3" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M3 7c0 2.8 2.2 5 5 5s5-2.2 5-5M8 12v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              {micActive ? 'Micro ON' : 'Micro OFF'}
            </button>
            <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>{participants.length} / {session?.maxStudents ?? 10} élèves</span>
            {session && !session.paid && (
              <Link href={`/admin/payment/${session.id}`}
                className="text-xs px-2.5 py-1 rounded-lg font-medium"
                style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                Débloquer 300 FCFA
              </Link>
            )}
            {session && session.paid && (
              <span className="text-xs px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(58,242,75,0.1)', color: '#3AF24B' }}>
                Session débloquée
              </span>
            )}
            {pendingHandRaises.length > 0 && (
              <span className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}>
                ✋ {pendingHandRaises.length} main{pendingHandRaises.length > 1 ? 's' : ''} levée{pendingHandRaises.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </nav>

      {error && (
        <div className="px-6 pt-4">
          <div className="rounded-xl px-4 py-3" style={{ backgroundColor: 'rgba(232,113,74,0.1)', border: '1px solid rgba(232,113,74,0.2)' }}>
            <p className="text-sm" style={{ color: '#E8714A' }}>{error}</p>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col p-4 gap-4">
        {selectedParticipant ? (
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium" style={{ color: 'var(--ht-text-muted)' }}>
                Vue élève — {selectedParticipant.userId.slice(0, 8)}
              </h2>
              <div className="flex items-center gap-2">
                {pendingHandRaises.some(h => h.participantId === selectedParticipant.id) && (
                  <button
                    onClick={() => resolveHandRaise(selectedParticipant.id)}
                    className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                    style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}
                  >
                    Résoudre la main levée
                  </button>
                )}
                <button
                  onClick={() => setSelectedParticipantId(null)}
                  className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                  style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
                >
                  Vue mosaïque
                </button>
              </div>
            </div>
            {/* Split view — écran gauche, webcam droite */}
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)', aspectRatio: '16/9' }}>
                <StudentView participant={selectedParticipant} room={roomRef.current ?? undefined} />
              </div>
              <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)', aspectRatio: '16/9' }}>
                <WebcamView participantId={selectedParticipant.userId} room={roomRef.current ?? undefined} />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-4">
            <h2 className="text-sm font-medium" style={{ color: 'var(--ht-text-muted)' }}>
              Vue mosaïque — cliquez sur un élève pour le split view
            </h2>
            <StudentGrid
              participants={participants}
              handRaises={handRaises}
              cutWebcam={handleCutWebcam}
              onSelectParticipant={setSelectedParticipantId}
              room={roomRef.current ?? undefined}
              profileNames={profileNames}
            />
          </div>
        )}
      </main>
    </div>
  )
}