// components/StudentGrid.tsx
// H.Teach — Student Grid VOID NEON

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
      'relative rounded-lg overflow-hidden aspect-video flex items-center justify-center group transition-all duration-200',
      handRaised ? 'shadow-[0_0_20px_rgba(249,255,0,0.3)]' : '',
      onSelect ? 'cursor-pointer' : ''
    ].join(' ')}
    style={{
      background: 'radial-gradient(circle at center, rgba(20,20,30,0.8) 0%, rgba(2,2,5,0) 70%)',
      border: handRaised ? '1px solid rgba(249,255,0,0.4)' : '1px solid rgba(0,243,255,0.2)',
    }}
  >
    {participant.webcamActive ? (
      <WebcamView participantId={participant.userId} />
    ) : (
      <div className="flex flex-col items-center gap-1.5">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(0,243,255,0.3)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
        </svg>
        <span className="text-[10px] void-text-dim uppercase tracking-tighter">Webcam off</span>
      </div>
    )}
    {!participant.webcamActive && participant.screenActive && onExpandScreen && (
      <button onClick={(e) => { e.stopPropagation(); onExpandScreen() }} className="absolute top-2 left-2 flex items-center gap-1 px-3 py-1 rounded border text-[10px] font-black uppercase tracking-tighter"
        style={{ backgroundColor: 'rgba(191,0,255,0.1)', borderColor: 'rgba(191,0,255,0.3)', color: '#bf00ff' }}>
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="2" width="14" height="10" rx="1.5" /><path d="M5 14h6M8 12v2" />
        </svg>
        Voir écran
      </button>
    )}
    {participant.screenActive && (
      <div className="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-black uppercase tracking-tighter"
        style={{ backgroundColor: 'rgba(0,243,255,0.1)', borderColor: 'rgba(0,243,255,0.3)', color: '#00f3ff' }}>
        Écran
      </div>
    )}
    {handRaised && (
      <div className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-[#f9ff00] flex items-center justify-center animate-pulse shadow-[0_0_12px_rgba(249,255,0,0.6)]">
        <span className="text-[10px]">✋</span>
      </div>
    )}
    <div className="absolute bottom-2 left-2 z-10 text-[10px] font-black px-2 py-0.5 rounded"
      style={{ color: '#ffffff', backgroundColor: 'rgba(0,0,0,0.6)', border: '1px solid rgba(0,243,255,0.2)' }}>
      {displayName ?? participant.userId.slice(0, 8)}
    </div>
    <div className="absolute bottom-2 right-2">
      <span className="w-2 h-2 rounded-full bg-[#0aff0a] block shadow-[0_0_8px_#0aff0a]" />
    </div>
    {participant.webcamActive && (
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
        {participant.screenActive && onExpandScreen && (
          <button onClick={(e) => { e.stopPropagation(); onExpandScreen() }} className="flex items-center gap-1 px-3 py-1.5 rounded border text-[10px] font-black uppercase tracking-tighter"
            style={{ backgroundColor: 'rgba(191,0,255,0.1)', borderColor: 'rgba(191,0,255,0.3)', color: '#bf00ff' }}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="2" width="14" height="10" rx="1.5" /><path d="M5 14h6M8 12v2" />
            </svg>
            Voir écran
          </button>
        )}
        <button onClick={(e) => { e.stopPropagation(); if (window.confirm('Couper la webcam de cet élève ?')) onCutWebcam() }} className="flex items-center gap-1 px-3 py-1.5 rounded border text-[10px] font-black uppercase tracking-tighter"
          style={{ backgroundColor: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)', color: '#f87171' }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
          Couper webcam
        </button>
      </div>
    )}
  </div>
)

const EmptySlot = ({ index }: { index: number }) => (
  <div className="relative border border-dashed rounded-lg aspect-video flex items-center justify-center"
    style={{ backgroundColor: 'rgba(0,243,255,0.03)', borderColor: 'rgba(0,243,255,0.1)', color: 'rgba(138,138,154,0.4)' }}>
    <span className="text-[10px] uppercase tracking-tighter">Élève {index + 1}</span>
  </div>
)

export default function StudentGrid({ participants, handRaises, cutWebcam, onSelectParticipant, room, profileNames }: StudentGridProps) {
  const [expandedParticipant, setExpandedParticipant] = useState<Participant | null>(null)
  const raisedIds = new Set(handRaises.filter(h => h.resolvedStatus === 'pending').map(h => h.participantId))
  const slots = Array.from({ length: 10 }, (_, i) => participants[i] ?? null)

  return (
    <>
      {expandedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(2,2,5,0.95)' }} onClick={() => setExpandedParticipant(null)}>
          <div className="relative w-full max-w-5xl rounded-xl overflow-hidden border border-white/10 aspect-[16/9]" onClick={e => e.stopPropagation()}>
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0aff0a] shadow-[0_0_8px_#0aff0a]" />
                <span className="text-xs font-black uppercase tracking-tighter void-text-muted">
                  {profileNames?.get(expandedParticipant.userId) ?? expandedParticipant.userId.slice(0, 8)}
                </span>
              </div>
              <button onClick={() => setExpandedParticipant(null)} className="void-btn-ghost text-xs px-3 py-1.5" style={{ color: 'rgba(138,138,154,0.6)', borderColor: 'rgba(0,243,255,0.2)' }}>
                Fermer
              </button>
            </div>
            <StudentView participant={expandedParticipant} room={room} />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {slots.map((participant, i) => {
          if (participant) {
            return (
              <StudentCard
                key={participant.id} participant={participant}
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
