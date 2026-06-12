import { useEffect, useRef } from 'react'
import { Room, RoomEvent, RemoteParticipant, RemoteTrack, Track, RemoteTrackPublication } from 'livekit-client'
import { Participant } from '../types/interfaces'

interface StudentViewProps {
  participant: Participant
  room?: Room
}

export default function StudentView({ participant, room }: StudentViewProps) {
  const screenVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!room || !screenVideoRef.current) return

    // Attacher les tracks déjà présents au moment du montage
    const attachExisting = (remote: RemoteParticipant) => {
      if (remote.identity !== participant.userId) return
      remote.trackPublications.forEach(publication => {
        if (publication.track && publication.track.source === Track.Source.ScreenShare) {
          publication.track.attach(screenVideoRef.current!)
        }
      })
    }
    room.remoteParticipants.forEach(attachExisting)

    // Écouter les nouveaux tracks
    const handleTrackSubscribed = (
      track: RemoteTrack,
      _publication: RemoteTrackPublication,
      remote: RemoteParticipant
    ) => {
      if (remote.identity === participant.userId && track.source === Track.Source.ScreenShare) {
        track.attach(screenVideoRef.current!)
      }
    }

    const handleTrackUnsubscribed = (
      track: RemoteTrack,
      _publication: RemoteTrackPublication,
      remote: RemoteParticipant
    ) => {
      if (remote.identity === participant.userId && track.source === Track.Source.ScreenShare) {
        track.detach()
      }
    }

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed)
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)

    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed)
      room.off(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)
    }
  }, [room, participant.userId])

  return (
    <div className="relative w-full h-full flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg-card)' }}>
      <video
        ref={screenVideoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-contain"
        style={{ display: participant.screenActive ? 'block' : 'none' }}
      />
      {!participant.screenActive && (
        <div className="flex flex-col items-center gap-2 pointer-events-none" style={{ color: 'var(--ht-border)' }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="3" y="5" width="26" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 28h10M16 23v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>Écran non partagé</span>
        </div>
      )}
      <div className="absolute top-2 left-2">
        <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ color: 'var(--ht-text-dim)', backgroundColor: 'rgba(26,26,26,0.8)' }}>
          {participant.userId.slice(0, 8)}
        </span>
      </div>
    </div>
  )
}