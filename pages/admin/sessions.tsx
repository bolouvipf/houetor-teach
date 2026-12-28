// pages/admin/sessions.tsx
// H.Teach — Sessions VOID NEON

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../../lib/supabase/client'
import { Profile, Session } from '../../types/interfaces'
import Navbar from '../../components/Navbar'

export default function SessionsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/auth/login'); return }
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (!profileData) { router.push('/auth/login'); return }
      setProfile({
        id: profileData.id, email: profileData.email, fullName: profileData.full_name,
        role: profileData.role, avatarUrl: profileData.avatar_url, createdAt: new Date(profileData.created_at),
      })
    }
    checkAuth()
  }, [router])

  useEffect(() => { if (!profile) return; fetchSessions() }, [profile])

  const fetchSessions = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('sessions').select('*').order('created_at', { ascending: false })
    if (error) { showToast(error.message, 'error'); setLoading(false); return }
    setSessions((data ?? []).map((s: Record<string, unknown>) => ({
      id: s.id as string, title: s.title as string,
      createdBy: { id: s.created_by } as Profile,
      adminIds: (s.admin_ids as string[]) ?? [],
      status: s.status as 'active' | 'completed',
      maxStudents: s.max_students as number,
      paid: s.paid as boolean,
      createdAt: new Date(s.created_at as string),
    })))
    setLoading(false)
  }

  const createSession = async () => {
    if (!newTitle.trim() || !profile) return
    setCreating(true)
    const { error } = await supabase.from('sessions').insert({
      title: newTitle.trim(), created_by: profile.id, admin_ids: [profile.id],
      status: 'active', max_students: 10,
    })
    if (error) { showToast(error.message, 'error') }
    else { setNewTitle(''); setShowForm(false); fetchSessions() }
    setCreating(false)
  }

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type }); setTimeout(() => setToast(null), 3000)
  }

  const closeSession = async (sessionId: string) => {
    await supabase.from('sessions').update({ status: 'completed' }).eq('id', sessionId)
    fetchSessions()
  }

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#020205' }}>
      <div className="void-loader" />
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#020205', color: '#ffffff' }}>
      <Navbar profile={profile} currentPage="sessions" />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight void-neon-text mb-1">Sessions</h1>
            <p className="text-sm void-text-muted">Gère tes sessions d’enseignement.</p>
          </div>
          <button onClick={() => setShowForm(true)} className="void-btn text-sm px-6 py-3">
            Nouvelle session
          </button>
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 mb-8 border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {showForm && (
          <div className="void-card p-8 mb-10 border-[#00f3ff]/30">
            <h2 className="text-sm font-black uppercase mb-6 tracking-widest void-text-cyan">Nouvelle session</h2>
            <div className="flex gap-4">
              <input
                type="text" placeholder="Titre de la session" value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createSession()}
                className="flex-1 void-input text-sm"
              />
              <button onClick={createSession} disabled={creating || !newTitle.trim()} className="void-btn text-sm px-6 disabled:opacity-30 disabled:cursor-not-allowed">
                {creating ? 'Création…' : 'Créer'}
              </button>
              <button onClick={() => { setShowForm(false); setNewTitle('') }} className="void-btn-ghost text-sm px-6 py-3">
                Annuler
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="void-card p-6 animate-pulse">
                <div className="h-4 w-3/4 bg-[#00f3ff]/10 mb-3 rounded" />
                <div className="h-3 w-1/3 bg-[#00f3ff]/10 rounded" />
              </div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="void-card p-20 text-center border-style-dashed border-[#00f3ff]/30">
            <p className="void-text-muted">Aucune session pour le moment.</p>
            <button onClick={() => setShowForm(true)} className="void-text-cyan hover:text-white mt-4 inline-block">Créer ta première session →</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sessions.map(session => (
              <div key={session.id} className="void-card p-6 group hover:border-cyan-500/50 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-base font-black uppercase tracking-tight">{session.title}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] px-2 py-1 rounded"
                      style={session.status === 'active'
                        ? { backgroundColor: 'rgba(0,243,255,0.1)', color: '#00f3ff', border: '1px solid rgba(0,243,255,0.3)' }
                        : { backgroundColor: 'rgba(138,138,154,0.1)', color: 'rgba(138,138,154,0.6)', border: '1px solid rgba(138,138,154,0.3)' }}
                    >
                      {session.status === 'active' ? '● Live' : 'Terminée'}
                    </span>
                    {session.status === 'active' && (
                      <span className="text-[10px] px-2 py-1 rounded"
                        style={session.paid
                          ? { backgroundColor: 'rgba(0,243,255,0.1)', color: '#00f3ff', border: '1px solid rgba(0,243,255,0.3)' }
                          : { backgroundColor: 'rgba(249,255,0,0.1)', color: '#f9ff00', border: '1px solid rgba(249,255,0,0.3)' }}
                      >
                        {session.paid ? 'Débloqué' : '3/10'}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs mb-6 void-text-dim">
                  {new Date(session.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <div className="flex gap-3">
                  {session.status === 'active' && (
                    <button
                      onClick={() => { const link = window.location.origin + '/join/' + session.id; navigator.clipboard.writeText(link); showToast('Lien copié !') }}
                      className="void-btn-ghost text-xs px-4 py-2.5"
                    >
                      Lien
                    </button>
                  )}
                  {session.status === 'active' && !session.paid && (
                    <Link href={`/admin/payment/${session.id}`} className="void-btn-ghost text-xs px-4 py-2.5"
                      style={{ backgroundColor: 'rgba(249,255,0,0.1)', color: '#f9ff00', border: '1px solid rgba(249,255,0,0.3)' }}
                    >
                      Débloquer
                    </Link>
                  )}
                  {session.status === 'active' && (
                    <Link href={`/admin/session/${session.id}`} className="void-btn flex-1 text-xs text-center py-2.5">
                      Rejoindre
                    </Link>
                  )}
                  {session.status === 'active' && (
                    <button onClick={() => closeSession(session.id)} className="void-btn-ghost text-xs px-4 py-2.5">
                      Terminer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border border-[#00f3ff]/30 bg-[#00f3ff]/10 text-[#00f3ff] text-sm font-black uppercase tracking-tighter shadow-[0_0_20px_rgba(0,243,255,0.4)]">
            {toast.message}
          </div>
        )}
      </main>
    </div>
  )
}
