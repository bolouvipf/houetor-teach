import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase/client'
import {
  Room,
  RoomEvent,
  LocalVideoTrack,
  Track,
  createLocalScreenTracks,
} from 'livekit-client'
import { Participant, HandRaiseEvent, Session, UserRole, Profile } from '../../types/interfaces'
import HouetorTeachLogo from '../../components/HouetorTeachLogo'

export default function StudentViewPage() {
  const router = useRouter()
  const { sessionId } = router.query

  const [participant, setParticipant] = useState<Participant | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [handRaised, setHandRaised] = useState(false)
  const [screenActive, setScreenActive] = useState(false)
  const [webcamActive, setWebcamActive] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)

  const roomRef = useRef<Room | null>(null)
  const screenVideoRef = useRef<HTMLVideoElement>(null)
  const webcamVideoRef = useRef<HTMLVideoElement>(null)
  const screenTrackRef = useRef<LocalVideoTrack | null>(null)
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!sessionId) return

    const init = async () => {
      setLoading(true)

      const { data: { session: authSession } } = await supabase.auth.getSession()
      if (!authSession) {
        router.push('/auth/login')
        return
      }

      const { data: sessionData, error: sessionError } = await supabase
        .from('sessions').select('*').eq('id', sessionId).single()

      if (sessionError || !sessionData) {
        setError('Session introuvable.')
        setLoading(false)
        return
      }

      setSession({
        id: sessionData.id,
        title: sessionData.title,
        createdBy: { id: sessionData.created_by } as Profile,
        adminIds: sessionData.admin_ids ?? [],
        status: sessionData.status,
        maxStudents: sessionData.max_students,
        paid: sessionData.paid,
        createdAt: new Date(sessionData.created_at),
      })

      const { data: participantData } = await supabase
        .from('participants').select('*')
        .eq('session_id', sessionId)
        .eq('user_id', authSession.user.id)
        .single()

      if (!participantData) {
        router.push('/join/' + sessionId)
        return
      }

      const mapped: Participant = {
        id: participantData.id,
        sessionId: participantData.session_id,
        userId: participantData.user_id,
        role: participantData.role as UserRole,
        handRaised: participantData.hand_raised,
        screenActive: participantData.screen_active,
        webcamActive: participantData.webcam_active,
        joinedAt: new Date(participantData.joined_at),
      }

      setParticipant(mapped)
      setHandRaised(mapped.handRaised)
      setScreenActive(mapped.screenActive)
      setWebcamActive(mapped.webcamActive)

      await connectToLiveKit(authSession.user.id, sessionId as string)
      heartbeatRef.current = setInterval(async () => {
        try {
          const token = (await supabase.auth.getSession()).data.session?.access_token
          if (!token || !mapped) return
          await fetch('/api/livekit/heartbeat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ participantId: mapped.id }),
          })
        } catch { /* ignore */ }
      }, 30_000)
      setLoading(false)
    }

    init()
    return () => {
      roomRef.current?.disconnect()
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
    }
  }, [sessionId, router])

  const connectToLiveKit = async (userId: string, roomId: string) => {
    try {
      const accessToken = (await supabase.auth.getSession()).data.session?.access_token
      const response = await fetch('/api/livekit/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ roomId, participantIdentity: userId }),
      })
      if (!response.ok) throw new Error('Token LiveKit introuvable.')
      const { token } = await response.json()
      const room = new Room()
      roomRef.current = room
      room.on(RoomEvent.Connected, () => setConnected(true))
      room.on(RoomEvent.Disconnected, () => setConnected(false))
      await room.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token)
    } catch (err) {
      console.error('[LiveKit]', err)
    }
  }

  const toggleHandRaise = async () => {
    if (!participant) return
    const newValue = !handRaised
    try {
      await supabase.from('participants').update({ hand_raised: newValue }).eq('id', participant.id)
      if (newValue) {
        await supabase.from('hand_raise_events').insert({
          participant_id: participant.id,
          session_id: participant.sessionId,
          timestamp: new Date().toISOString(),
          resolved_status: 'pending',
        })
      }
      setHandRaised(newValue)
    } catch (err) {
      console.error('[Hand raise]', err)
    }
  }

  const toggleScreenShare = async () => {
    if (!participant || !roomRef.current) return
    try {
      if (!screenActive) {
        const tracks = await createLocalScreenTracks({ audio: false })
        const videoTrack = tracks.find(t => t.kind === 'video') as LocalVideoTrack | undefined
        if (videoTrack) {
          screenTrackRef.current = videoTrack
          if (screenVideoRef.current) videoTrack.attach(screenVideoRef.current)
          await roomRef.current.localParticipant.publishTrack(videoTrack)
          await supabase.from('participants').update({ screen_active: true }).eq('id', participant.id)
          setScreenActive(true)
        }
      } else {
        if (screenTrackRef.current) {
          screenTrackRef.current.stop()
          await roomRef.current.localParticipant.unpublishTrack(screenTrackRef.current)
          screenTrackRef.current = null
        }
        await supabase.from('participants').update({ screen_active: false }).eq('id', participant.id)
        setScreenActive(false)
      }
    } catch (err) {
      console.error('[Screen]', err)
      setError("Impossible de partager l'écran.")
    }
  }

  const toggleWebcam = async () => {
    if (!participant || !roomRef.current) return
    try {
      if (!webcamActive) {
        await roomRef.current.localParticipant.setCameraEnabled(true)
        // Attacher le flux local au <video>
        const camPublication = roomRef.current.localParticipant.getTrackPublication(Track.Source.Camera)
        if (camPublication?.track && webcamVideoRef.current) {
          camPublication.track.attach(webcamVideoRef.current)
        }
        await supabase.from('participants').update({ webcam_active: true }).eq('id', participant.id)
        setWebcamActive(true)
      } else {
        const camPublication = roomRef.current.localParticipant.getTrackPublication(Track.Source.Camera)
        if (camPublication?.track && webcamVideoRef.current) {
          camPublication.track.detach(webcamVideoRef.current)
        }
        await roomRef.current.localParticipant.setCameraEnabled(false)
        await supabase.from('participants').update({ webcam_active: false }).eq('id', participant.id)
        setWebcamActive(false)
      }
    } catch (err) {
      console.error('[Webcam]', err)
    }
  }

  const toggleMic = async () => {
    if (!roomRef.current) return
    try {
      await roomRef.current.localParticipant.setMicrophoneEnabled(!micActive)
      await supabase.from('participants').update({ mic_active: !micActive }).eq('id', participant?.id)
      setMicActive(!micActive)
    } catch (err) {
      console.error('[Mic]', err)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div className="flex items-center gap-3" style={{ color: 'var(--ht-text-muted)' }}>
        <svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="8" stroke="#E8714A" strokeWidth="2" strokeDasharray="25 20" />
        </svg>
        Connexion à la session...
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}>
      <nav className="sticky top-0 z-40 backdrop-blur-sm" style={{ backgroundColor: 'var(--ht-bg-nav)', borderBottom: '1px solid var(--ht-border)' }}>
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <HouetorTeachLogo size="sm" />
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs" style={{ color: connected ? '#3AF24B' : 'var(--ht-text-dim)' }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: connected ? '#3AF24B' : '#555' }} />
              {connected ? 'Connecté' : 'Hors ligne'}
            </span>
            <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>{session?.title}</span>
          </div>
        </div>
      </nav>

      {error && (
        <div className="max-w-5xl mx-auto w-full px-6 pt-4">
          <div className="rounded-xl px-4 py-3" style={{ backgroundColor: 'rgba(232,113,74,0.1)', border: '1px solid rgba(232,113,74,0.2)' }}>
            <p className="text-sm" style={{ color: '#E8714A' }}>{error}</p>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl overflow-hidden aspect-video flex items-center justify-center relative" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
            <video ref={screenVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" style={{ display: screenActive ? 'block' : 'none' }} />
            {!screenActive && (
              <div className="text-center">
                <svg className="mx-auto mb-2" width="32" height="32" viewBox="0 0 32 32" fill="none" style={{ color: 'var(--ht-border)' }}>
                  <rect x="3" y="5" width="26" height="18" rx="2.5" stroke="currentColor" strokeWidth="2" />
                  <path d="M11 28h10M16 23v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-sm" style={{ color: 'var(--ht-text-dim)' }}>Écran non partagé</p>
              </div>
            )}
            <div className="absolute top-2 left-2">
              <span className="text-xs px-2 py-0.5 rounded" style={{ color: 'var(--ht-text-dim)', backgroundColor: 'var(--ht-bg-nav)' }}>Écran</span>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden aspect-video flex items-center justify-center relative" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
            <video ref={webcamVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" style={{ display: webcamActive ? 'block' : 'none' }} />
            {!webcamActive && (
              <div className="text-center">
                <svg className="mx-auto mb-2" width="32" height="32" viewBox="0 0 32 32" fill="none" style={{ color: 'var(--ht-border)' }}>
                  <circle cx="16" cy="12" r="5" stroke="currentColor" strokeWidth="2" />
                  <path d="M6 28c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-sm" style={{ color: 'var(--ht-text-dim)' }}>Webcam désactivée</p>
              </div>
            )}
            <div className="absolute top-2 left-2">
              <span className="text-xs px-2 py-0.5 rounded" style={{ color: 'var(--ht-text-dim)', backgroundColor: 'var(--ht-bg-nav)' }}>Webcam</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--ht-text-muted)' }}>Contrôles</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={toggleScreenShare}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: screenActive ? 'rgba(232,113,74,0.15)' : 'var(--ht-bg)',
                border: screenActive ? '1px solid rgba(232,113,74,0.4)' : '1px solid var(--ht-border)',
                color: screenActive ? '#E8714A' : 'var(--ht-text-muted)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="2" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M5 14h6M8 12v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              {screenActive ? 'Arrêter le partage' : "Partager l'écran"}
            </button>

            <button
              onClick={toggleWebcam}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: webcamActive ? 'rgba(232,113,74,0.15)' : 'var(--ht-bg)',
                border: webcamActive ? '1px solid rgba(232,113,74,0.4)' : '1px solid var(--ht-border)',
                color: webcamActive ? '#E8714A' : 'var(--ht-text-muted)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.4" />
                <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              {webcamActive ? 'Désactiver webcam' : 'Activer webcam'}
            </button>

            <button
              onClick={toggleMic}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: micActive ? 'rgba(232,113,74,0.15)' : 'var(--ht-bg)',
                border: micActive ? '1px solid rgba(232,113,74,0.4)' : '1px solid var(--ht-border)',
                color: micActive ? '#E8714A' : 'var(--ht-text-muted)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="5" y="1" width="6" height="9" rx="3" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M3 7c0 2.8 2.2 5 5 5s5-2.2 5-5M8 12v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              {micActive ? 'Couper le micro' : 'Activer le micro'}
            </button>

            <button
              onClick={toggleHandRaise}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: handRaised ? 'rgba(245,158,11,0.15)' : 'var(--ht-bg)',
                border: handRaised ? '1px solid rgba(245,158,11,0.4)' : '1px solid var(--ht-border)',
                color: handRaised ? '#f59e0b' : 'var(--ht-text-muted)'
              }}
            >
              <span className="text-base leading-none">✋</span>
              {handRaised ? 'Baisser la main' : 'Lever la main'}
            </button>
          </div>

          {handRaised && (
            <div className="mt-4 rounded-lg px-4 py-2.5 flex items-center gap-2" style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <span className="text-sm">✋</span>
              <p className="text-sm" style={{ color: '#f59e0b' }}>
                Votre main est levée — l&apos;enseignant a été notifié.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}