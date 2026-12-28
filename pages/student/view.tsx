// pages/student/view.tsx
// H.Teach — Student View VOID NEON

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../../lib/supabase/client'
import {
  Room, RoomEvent, LocalVideoTrack, Track, createLocalScreenTracks,
} from 'livekit-client'
import { Participant, Session, UserRole, Profile } from '../../types/interfaces'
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
      if (!authSession) { router.push('/auth/login'); return }

      const { data: sessionData, error: sessionError } = await supabase
        .from('sessions').select('*').eq('id', sessionId).single()
      if (sessionError || !sessionData) { setError('Session introuvable.'); setLoading(false); return }

      setSession({
        id: sessionData.id, title: sessionData.title,
        createdBy: { id: sessionData.created_by } as Profile,
        adminIds: sessionData.admin_ids ?? [], status: sessionData.status,
        maxStudents: sessionData.max_students, paid: sessionData.paid,
        createdAt: new Date(sessionData.created_at),
      })

      const { data: participantData } = await supabase
        .from('participants').select('*').eq('session_id', sessionId).eq('user_id', authSession.user.id).single()
      if (!participantData) { router.push('/join/' + sessionId); return }

      const mapped: Participant = {
        id: participantData.id, sessionId: participantData.session_id, userId: participantData.user_id,
        role: participantData.role as UserRole, handRaised: participantData.hand_raised,
        screenActive: participantData.screen_active, webcamActive: participantData.webcam_active,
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
            method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ participantId: mapped.id }),
          })
        } catch { /* ignore */ }
      }, 30_000)
      setLoading(false)
    }
    init()
    return () => { roomRef.current?.disconnect(); if (heartbeatRef.current) clearInterval(heartbeatRef.current) }
  }, [sessionId, router])

  const connectToLiveKit = async (userId: string, roomId: string) => {
    try {
      const accessToken = (await supabase.auth.getSession()).data.session?.access_token
      const response = await fetch('/api/livekit/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ roomId, participantIdentity: userId }),
      })
      if (!response.ok) throw new Error('Token LiveKit introuvable.')
      const { token } = await response.json()
      const room = new Room()
      roomRef.current = room
      room.on(RoomEvent.Connected, () => setConnected(true))
      room.on(RoomEvent.Disconnected, () => setConnected(false))
      await room.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token)
    } catch (err) { console.error('[LiveKit]', err) }
  }

  const toggleHandRaise = async () => {
    if (!participant) return
    const newValue = !handRaised
    try {
      await supabase.from('participants').update({ hand_raised: newValue }).eq('id', participant.id)
      if (newValue) {
        await supabase.from('hand_raise_events').insert({
          participant_id: participant.id, session_id: participant.sessionId,
          timestamp: new Date().toISOString(), resolved_status: 'pending',
        })
      }
      setHandRaised(newValue)
    } catch (err) { console.error('[Hand raise]', err) }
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
    } catch { setError("Impossible de partager l'écran.") }
  }

  const toggleWebcam = async () => {
    if (!participant || !roomRef.current) return
    try {
      if (!webcamActive) {
        await roomRef.current.localParticipant.setCameraEnabled(true)
        const camPub = roomRef.current.localParticipant.getTrackPublication(Track.Source.Camera)
        if (camPub?.track && webcamVideoRef.current) camPub.track.attach(webcamVideoRef.current)
        await supabase.from('participants').update({ webcam_active: true }).eq('id', participant.id)
        setWebcamActive(true)
      } else {
        const camPub = roomRef.current.localParticipant.getTrackPublication(Track.Source.Camera)
        if (camPub?.track && webcamVideoRef.current) camPub.track.detach(webcamVideoRef.current)
        await roomRef.current.localParticipant.setCameraEnabled(false)
        await supabase.from('participants').update({ webcam_active: false }).eq('id', participant.id)
        setWebcamActive(false)
      }
    } catch (err) { console.error('[Webcam]', err) }
  }

  const toggleMic = async () => {
    if (!roomRef.current) return
    try {
      await roomRef.current.localParticipant.setMicrophoneEnabled(!micActive)
      await supabase.from('participants').update({ mic_active: !micActive }).eq('id', participant?.id)
      setMicActive(!micActive)
    } catch (err) { console.error('[Mic]', err) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#020205' }}>
      <div className="void-loader" />
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#020205', color: '#ffffff' }}>
      <nav className="sticky top-0 z-40 border-b void-glass" style={{ height: '64px' }}>
        <div className="max-w-5xl mx-auto px-6 h-full flex items-center justify-between">
          <HouetorTeachLogo size="sm" showText />
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-xs void-text-cyan font-black uppercase tracking-tighter">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: connected ? '#0aff0a' : '#555', boxShadow: connected ? '0 0 8px #0aff0a' : 'none' }} />
              {connected ? 'Connecté' : 'Hors ligne'}
            </span>
            <span className="text-xs void-text-muted">{session?.title}</span>
          </div>
        </div>
      </nav>

      {error && (
        <div className="max-w-5xl mx-auto w-full px-6 pt-4">
          <div className="rounded-lg px-4 py-3 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">{error}</div>
        </div>
      )}

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MediaPane label="ÉCRAN" ref={screenVideoRef} active={screenActive} />
          <MediaPane label="WEBCAM" ref={webcamVideoRef} active={webcamActive} />
        </div>

        <div className="void-card p-8 border-[#00f3ff]/30">
          <h2 className="text-xs font-black uppercase mb-6 tracking-widest void-text-cyan">Contrôles</h2>
          <div className="flex flex-wrap gap-4">
            <ControlBtn
              active={screenActive}
              onClick={toggleScreenShare}
              icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="2" width="14" height="10" rx="1.5" /><path d="M5 14h6M8 12v2" /></svg>}
              label={screenActive ? 'Arrêter le partage' : "Partager l'écran"}
              color="cyan"
            />
            <ControlBtn
              active={webcamActive}
              onClick={toggleWebcam}
              icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="8" cy="6" r="3" /><path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" /></svg>}
              label={webcamActive ? 'Désactiver webcam' : 'Activer webcam'}
              color="magenta"
            />
            <ControlBtn
              active={micActive}
              onClick={toggleMic}
              icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><rect x="5" y="1" width="6" height="9" rx="3" /><path d="M3 7c0 2.8 2.2 5 5 5s5-2.2 5-5M8 12v3" /></svg>}
              label={micActive ? 'Couper le micro' : 'Activer le micro'}
              color="yellow"
            />
            <ControlBtn
              active={handRaised}
              onClick={toggleHandRaise}
              icon={<span className="text-lg">✋</span>}
              label={handRaised ? 'Baisser la main' : 'Lever la main'}
              color="yellow"
            />
          </div>
          {handRaised && (
            <div className="mt-6 rounded-lg px-4 py-3 border border-[#f9ff00]/30 bg-[#f9ff00]/10 flex items-center gap-3">
              <span className="text-lg">✋</span>
              <p className="text-sm void-text-yellow font-semibold">Votre main est levée — l’enseignant a été notifié.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function MediaPane({ label, ref, active }: { label: string; ref: React.RefObject<HTMLVideoElement | null>; active: boolean }) {
  return (
    <div className="relative rounded-lg border border-white/10 overflow-hidden aspect-video flex items-center justify-center bg-black/40">
      <video ref={ref} autoPlay muted playsInline className="w-full h-full object-cover" style={{ display: active ? 'block' : 'none' }} />
      {!active && (
        <div className="flex flex-col items-center gap-2">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="rgba(0,243,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {label === 'ÉCRAN' ? (
              <>
                <rect x="4" y="6" width="24" height="18" rx="2" />
                <path d="M14 26h4M16 22v4" />
              </>
            ) : (
              <>
                <circle cx="16" cy="12" r="5" />
                <path d="M6 26c0-5.5 4.5-10 10-10s10 4.5 10 10" />
              </>
            )}
          </svg>
          <p className="text-xs void-text-dim uppercase tracking-tighter">{label} non partagé</p>
        </div>
      )}
      <div className="absolute top-2 left-2 z-10">
        <span className="text-[10px] px-2 py-0.5 rounded border border-white/10 text-[rgba(138,138,154,0.6)] uppercase tracking-tighter">{label}</span>
      </div>
    </div>
  )
}

function ControlBtn({ active, onClick, icon, label, color }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; color: 'cyan' | 'magenta' | 'yellow' }) {
  const colors = {
    cyan: { border: 'rgba(0,243,255,0.3)', text: '#00f3ff', bg: 'rgba(0,243,255,0.1)', glow: '0 0 15px rgba(0,243,255,0.2)' },
    magenta: { border: 'rgba(191,0,255,0.3)', text: '#bf00ff', bg: 'rgba(191,0,255,0.1)', glow: '0 0 15px rgba(191,0,255,0.2)' },
    yellow: { border: 'rgba(249,255,0,0.3)', text: '#f9ff00', bg: 'rgba(249,255,0,0.1)', glow: '0 0 15px rgba(249,255,0,0.2)' },
  }
  const c = colors[color]
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-xs font-black uppercase tracking-tighter transition-all"
      style={{
        backgroundColor: active ? c.bg : 'transparent',
        borderColor: active ? c.border : 'rgba(138,138,154,0.2)',
        color: active ? c.text : 'rgba(138,138,154,0.6)',
        boxShadow: active ? c.glow : 'none',
      }}
    >
      {icon}
      {label}
    </button>
  )
}
