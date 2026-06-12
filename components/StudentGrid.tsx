import { useState } from 'react'
import { Participant, HandRaiseEvent } from '../types/interfaces'
import WebcamView from './WebcamView'
import StudentView from './StudentView'
import { Room } from 'livekit-client'

interface StudentGridProps {
  participants: Participant[]
  handRaises: HandRaiseEvent[]
  cutWebcam: (participantId: string) => void
  onSelectParticipant?: (participantId: string) => void
  room?: Room
  profileNames?: Map<string, string>
}

interface StudentCardProps {
  participant: Participant
  handRaised: boolean
  onSelect?: () => void
  onCutWebcam: () => void
  onExpandScreen?: () => void
  displayName?: string
}

const StudentCard = ({ participant, handRaised, onSelect, onCutWebcam, onExpandScreen, displayName }: StudentCardProps) => (
  <div
    onClick={onSelect}
    className={[
      'relative rounded-xl overflow-hidden aspect-video',
      'flex items-center justify-center group transition-all duration-150',
      handRaised ? 'shadow-amber-500/10 shadow-lg' : '',
      onSelect ? 'cursor-pointer' : ''
    ].join(' ')}
    style={{
      backgroundColor: 'var(--ht-bg-card)',
      border: handRaised ? '1px solid rgba(245,158,11,0.5)' : '1px solid var(--ht-border)'
    }}
  >
    {participant.webcamActive ? (
      <WebcamView participantId={participant.userId} />
    ) : (
      <div className="flex flex-col items-center gap-1.5" style={{ color: 'var(--ht-text-dim)' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="text-xs">Webcam off</span>
      </div>
    )}
    {!participant.webcamActive && participant.screenActive && onExpandScreen && (
      <button
        onClick={(e) => { e.stopPropagation(); onExpandScreen() }}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
        style={{ backgroundColor: 'rgba(232,113,74,0.2)', border: '1px solid rgba(232,113,74,0.4)', color: '#E8714A' }}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="2" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
          <path d="M5 14h6M8 12v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
        Voir écran
      </button>
    )}
    {participant.screenActive && (
      <div className="absolute top-2 left-2 flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded"
        style={{ backgroundColor: 'rgba(232,113,74,0.15)', border: '1px solid rgba(232,113,74,0.3)', color: '#E8714A' }}>
        Écran
      </div>
    )}
    {handRaised && (
      <div className="absolute top-2 right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center animate-bounce">
        <span className="text-xs">✋</span>
      </div>
    )}
    <div className="absolute bottom-2 left-2 text-[10px] font-medium px-1.5 py-0.5 rounded"
      style={{ color: 'var(--ht-text-muted)', backgroundColor: 'rgba(26,26,26,0.7)' }}>
      {displayName ?? participant.userId.slice(0, 8)}
    </div>
    <div className="absolute bottom-2 right-2">
      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full block" />
    </div>
    {participant.webcamActive && (
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
        {participant.screenActive && onExpandScreen && (
          <button
            onClick={(e) => { e.stopPropagation(); onExpandScreen() }}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'rgba(232,113,74,0.2)', border: '1px solid rgba(232,113,74,0.4)', color: '#E8714A' }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="2" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M5 14h6M8 12v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            Voir écran
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation()
            if (window.confirm('Couper la webcam de cet élève ?')) onCutWebcam()
          }}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
          style={{ backgroundColor: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171' }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Couper webcam
        </button>
      </div>
    )}
  </div>
)

const EmptySlot = ({ index }: { index: number }) => (
  <div className="relative border border-dashed rounded-xl aspect-video flex items-center justify-center"
    style={{ backgroundColor: 'rgba(18,18,18,0.4)', borderColor: 'var(--ht-border)', color: 'var(--ht-text-dim)' }}>
    <span className="text-xs">Élève {index + 1}</span>
  </div>
)

export default function StudentGrid({ participants, handRaises, cutWebcam, onSelectParticipant, room, profileNames }: StudentGridProps) {
  const [expandedParticipant, setExpandedParticipant] = useState<Participant | null>(null)
  const raisedIds = new Set(
    handRaises.filter(h => h.resolvedStatus === 'pending').map(h => h.participantId)
  )
  const slots = Array.from({ length: 10 }, (_, i) => participants[i] ?? null)

  return (
    <>
      {expandedParticipant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
          onClick={() => setExpandedParticipant(null)}
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)', aspectRatio: '16/9' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3"
              style={{ background: 'linear-gradient(to bottom, rgba(26,26,26,0.9), transparent)' }}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-xs font-medium" style={{ color: 'var(--ht-text-muted)' }}>
                  {profileNames?.get(expandedParticipant.userId) ?? expandedParticipant.userId.slice(0, 8)}
                </span>
                {!expandedParticipant.screenActive && (
                  <span className="text-xs" style={{ color: 'var(--ht-text-dim)' }}>— Écran non partagé</span>
                )}
              </div>
              <button
                onClick={() => setExpandedParticipant(null)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Fermer
              </button>
            </div>
            {/* Contenu — StudentView plein écran */}
            <StudentView participant={expandedParticipant} room={room} />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {slots.map((participant, i) => {
        if (participant) {
          return (
            <StudentCard
              key={participant.id}
              participant={participant}
              handRaised={raisedIds.has(participant.id)}
              onSelect={onSelectParticipant ? () => onSelectParticipant(participant.id) : undefined}
              onCutWebcam={() => cutWebcam(participant.id)}
              onExpandScreen={() => setExpandedParticipant(participant)}
              displayName={profileNames?.get(participant.userId)}
            />
          )
        }
        return <EmptySlot key={"empty-" + i} index={i} />
      })}
    </div>
    </>
  )
}