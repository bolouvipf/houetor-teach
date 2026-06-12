import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { UserRole, Profile, Session } from '../../types/interfaces'
import Navbar from '../../components/Navbar'
const supabase = createClient(
process.env.NEXT_PUBLIC_SUPABASE_URL!,
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
export default function SessionsPage() {
const router = useRouter()
const [profile, setProfile] = useState<Profile | null>(null)
const [sessions, setSessions] = useState<Session[]>([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState<string | null>(null)
const [creating, setCreating] = useState(false)
const [newTitle, setNewTitle] = useState('')
const [showForm, setShowForm] = useState(false)
useEffect(() => {
const checkAuth = async () => {
const { data: { session } } = await supabase.auth.getSession()
if (!session) { router.push('/auth/login'); return }
  const { data: profileData } = await supabase
    .from('profiles').select('*').eq('id', session.user.id).single()

  if (!profileData) { router.push('/auth/login'); return }

  const role = profileData.role as UserRole
  if (role !== UserRole.ADMIN && role !== UserRole.SUPER_ADMIN) {
    router.push('/student/view'); return
  }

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
fetchSessions()
}, [profile])
const fetchSessions = async () => {
setLoading(true)
const { data, error } = await supabase
.from('sessions')
.select('*')
.order('created_at', { ascending: false })
if (error) { setError(error.message); setLoading(false); return }

setSessions((data ?? []).map((s: Record<string, unknown>) => ({
  id: s.id as string,
  title: s.title as string,
  createdBy: { id: s.created_by } as Profile,
  adminIds: (s.admin_ids as string[]) ?? [],
  status: s.status as 'active' | 'completed',
  maxStudents: s.max_students as number,
  createdAt: new Date(s.created_at as string),
})))
setLoading(false)
}
const createSession = async () => {
if (!newTitle.trim() || !profile) return
setCreating(true)
const { error } = await supabase.from('sessions').insert({
  title: newTitle.trim(),
  created_by: profile.id,
  admin_ids: [profile.id],
  status: 'active',
  max_students: 10,
})

if (error) { setError(error.message) }
else { setNewTitle(''); setShowForm(false); fetchSessions() }
setCreating(false)
}
const closeSession = async (sessionId: string) => {
await supabase.from('sessions').update({ status: 'completed' }).eq('id', sessionId)
fetchSessions()
}
if (!profile) return (
<div className="min-h-screen bg-gray-950 flex items-center justify-center">
<div className="flex items-center gap-3 text-gray-400">
<svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
<circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" strokeDasharray="25 20" />
</svg>
Chargement...
</div>
</div>
)
return (
<div className="min-h-screen bg-gray-950 text-white">
<Navbar profile={profile} currentPage="sessions" />
  <main className="max-w-7xl mx-auto px-6 py-8">
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Sessions</h1>
        <p className="text-gray-500 text-sm mt-0.5">Gérez vos sessions d&apos;enseignement</p>
      </div>
      <button
        onClick={() => setShowForm(true)}
        className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Nouvelle session
      </button>
    </div>

    {error && (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    )}

    {showForm && (
      <div className="bg-gray-900 border border-indigo-500/30 rounded-xl p-6 mb-6">
        <h2 className="text-white font-medium mb-4">Créer une nouvelle session</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Titre de la session ex: Maths - Chapitre 3"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createSession()}
            className="flex-1 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            onClick={createSession}
            disabled={creating || !newTitle.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            {creating ? 'Création...' : 'Créer'}
          </button>
          <button
            onClick={() => { setShowForm(false); setNewTitle('') }}
            className="text-gray-400 hover:text-white border border-gray-700 text-sm px-4 py-2.5 rounded-lg transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    )}

    {loading ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 animate-pulse">
            <div className="h-4 bg-gray-800 rounded w-2/3 mb-3" />
            <div className="h-3 bg-gray-800 rounded w-1/3" />
          </div>
        ))}
      </div>
    ) : sessions.length === 0 ? (
      <div className="bg-gray-900 border border-gray-800 border-dashed rounded-xl p-16 text-center">
        <p className="text-gray-500 text-sm mb-3">Aucune session pour le moment.</p>
        <button onClick={() => setShowForm(true)} className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">
          Créer votre première session →
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.map(session => (
          <div key={session.id} className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-white font-medium text-sm leading-tight pr-2">{session.title}</h3>
              <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                session.status === 'active'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-gray-800 text-gray-500'
              }`}>
                {session.status === 'active' ? '● Live' : 'Terminée'}
              </span>
            </div>
            <p className="text-gray-600 text-xs mb-4">
              {new Date(session.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {/* Actions */}
            <div className="flex gap-2">
              {session.status === 'active' && (
                <button
                  onClick={() => {
                    const link = window.location.origin + '/join/' + session.id
                    navigator.clipboard.writeText(link)
                    alert('Lien copié !')
             }}
             className="text-xs px-3 py-2 rounded-lg transition-colors"
             style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
           >
             Lien
           </button>
        )}
        {session.status === 'active' && (
          <Link
            href={`/admin/session/${session.id}`}
                  className="flex-1 text-center bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2 rounded-lg transition-colors"
                >
                  Rejoindre
                </Link>
              )}
              {session.status === 'active' && (
                <button
                  onClick={() => closeSession(session.id)}
                  className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 px-3 py-2 rounded-lg transition-colors"
                >
                  Terminer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </main>
</div>
)
}