import { useEffect, useRef, useState } from 'react'
import { Room, RoomEvent, RemoteParticipant, RemoteTrack, Track, RemoteTrackPublication } from 'livekit-client'

interface WebcamViewProps {
  participantId: string
  room?: Room
}

export default function WebcamView({ participantId, room }: WebcamViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hasTrack, setHasTrack] = useState(false)

  useEffect(() => {
    if (!room || !videoRef.current) return

    const attachExisting = (remote: RemoteParticipant) => {
      if (remote.identity !== participantId) return
      remote.trackPublications.forEach(publication => {
        if (publication.track && publication.track.source === Track.Source.Camera) {
          publication.track.attach(videoRef.current!)
          setHasTrack(true)
        }
      })
    }
    room.remoteParticipants.forEach(attachExisting)

    const handleTrackSubscribed = (
      track: RemoteTrack,
      _publication: RemoteTrackPublication,
      remote: RemoteParticipant
    ) => {
      if (remote.identity === participantId && track.source === Track.Source.Camera) {
        track.attach(videoRef.current!)
        setHasTrack(true)
      }
    }

    const handleTrackUnsubscribed = (
      track: RemoteTrack,
      _publication: RemoteTrackPublication,
      remote: RemoteParticipant
    ) => {
      if (remote.identity === participantId && track.source === Track.Source.Camera) {
        track.detach()
        setHasTrack(false)
      }
    }

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed)
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)

    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed)
      room.off(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)
    }
  }, [room, participantId])

  return (
    <div className="relative w-full h-full flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg-card)' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
        style={{ display: hasTrack ? 'block' : 'none' }}
      />
      {!hasTrack && (
        <div className="flex flex-col items-center gap-2 pointer-events-none" style={{ color: 'var(--ht-border)' }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="10" r="5" stroke="currentColor" strokeWidth="1.8" />
            <path d="M4 26c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>Webcam désactivée</span>
        </div>
      )}
    </div>
  )
}