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
}

interface StudentCardProps {
  participant: Participant
  handRaised: boolean
  onSelect?: () => void
  onCutWebcam: () => void
  onExpandScreen?: () => void
}

const StudentCard = ({ participant, handRaised, onSelect, onCutWebcam, onExpandScreen }: StudentCardProps) => (
  <div
    onClick={onSelect}
    className={[
      'relative bg-gray-900 border rounded-xl overflow-hidden aspect-video',
      'flex items-center justify-center group transition-all duration-150',
      handRaised ? 'border-amber-500/50 shadow-amber-500/10 shadow-lg' : 'border-gray-800 hover:border-gray-700',
      onSelect ? 'cursor-pointer' : ''
    ].join(' ')}
  >
    {participant.webcamActive ? (
      <WebcamView participantId={participant.userId} />
    ) : (
      <div className="flex flex-col items-center gap-1.5 text-gray-700">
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
      <div className="absolute top-2 left-2 flex items-center gap-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] px-1.5 py-0.5 rounded">
        Écran
      </div>
    )}
    {handRaised && (
      <div className="absolute top-2 right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center animate-bounce">
        <span className="text-xs">✋</span>
      </div>
    )}
    <div className="absolute bottom-2 left-2 text-[10px] text-gray-500 font-mono">
      {participant.userId.slice(0, 8)}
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
          onClick={(e) => { e.stopPropagation(); onCutWebcam() }}
          className="bg-red-500/20 border border-red-500/40 text-red-400 text-xs px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors"
        >
          Couper webcam
        </button>
      </div>
    )}
  </div>
)

const EmptySlot = ({ index }: { index: number }) => (
  <div className="relative bg-gray-900/40 border border-gray-800/50 border-dashed rounded-xl aspect-video flex items-center justify-center">
    <span className="text-gray-700 text-xs">Élève {index + 1}</span>
  </div>
)

export default function StudentGrid({ participants, handRaises, cutWebcam, onSelectParticipant, room }: StudentGridProps) {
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
                <span className="text-xs font-mono" style={{ color: 'var(--ht-text-muted)' }}>
                  {expandedParticipant.userId.slice(0, 8)}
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
            />
          )
        }
        return <EmptySlot key={"empty-" + i} index={i} />
      })}
    </div>
    </>
  )
}