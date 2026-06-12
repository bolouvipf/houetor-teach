import { Participant, HandRaiseEvent } from '../types/interfaces'
import WebcamView from './WebcamView'

interface StudentGridProps {
  participants: Participant[]
  handRaises: HandRaiseEvent[]
  cutWebcam: (participantId: string) => void
  onSelectParticipant?: (participantId: string) => void
}

interface StudentCardProps {
  participant: Participant
  handRaised: boolean
  onSelect?: () => void
  onCutWebcam: () => void
}

const StudentCard = ({ participant, handRaised, onSelect, onCutWebcam }: StudentCardProps) => (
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
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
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

export default function StudentGrid({ participants, handRaises, cutWebcam, onSelectParticipant }: StudentGridProps) {
  const raisedIds = new Set(
    handRaises.filter(h => h.resolvedStatus === 'pending').map(h => h.participantId)
  )
  const slots = Array.from({ length: 10 }, (_, i) => participants[i] ?? null)

  return (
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
            />
          )
        }
        return <EmptySlot key={"empty-" + i} index={i} />
      })}
    </div>
  )
}