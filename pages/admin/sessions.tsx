// pages/admin/sessions.tsx
// Session management — create, list, close sessions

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

      const { data: profileData } = await supabase
        .from('profiles').select('*').eq('id', session.user.id).single()

      if (!profileData) { router.push('/auth/login'); return }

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
      .from('sessions').select('*').order('created_at', { ascending: false })

    if (error) { showToast(error.message, 'error'); setLoading(false); return }

    setSessions((data ?? []).map((s: Record<string, unknown>) => ({
      id: s.id as string,
      title: s.title as string,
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
      title: newTitle.trim(),
      created_by: profile.id,
      admin_ids: [profile.id],
      status: 'active',
      max_students: 10,
    })
    if (error) { showToast(error.message, 'error') }
    else { setNewTitle(''); setShowForm(false); fetchSessions() }
    setCreating(false)
  }

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const closeSession = async (sessionId: string) => {
    await supabase.from('sessions').update({ status: 'completed' }).eq('id', sessionId)
    fetchSessions()
  }

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ht-bg)' }}>
      <div className="flex items-center gap-3" style={{ color: 'var(--ht-text-muted)' }}>
        <svg className="animate-spin" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="8" stroke="#E8714A" strokeWidth="2" strokeDasharray="25 20" />
        </svg>
        Chargement...
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--ht-bg)', color: 'var(--ht-text)' }}>
      <Navbar profile={profile} currentPage="sessions" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--ht-text)' }}>Sessions</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--ht-text-muted)' }}>
              Gérez vos sessions d&apos;enseignement
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary-dark)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--ht-primary)')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Nouvelle session
          </button>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 mb-6"
            style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
          </div>
        )}

        {showForm && (
          <div className="rounded-xl p-6 mb-6"
            style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid rgba(232,113,74,0.3)' }}>
            <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--ht-text)' }}>
              Créer une nouvelle session
            </h2>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Titre de la session ex: Maths - Chapitre 3"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createSession()}
                className="flex-1 text-sm rounded-lg px-4 py-2.5 focus:outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--ht-bg)',
                  border: '1px solid var(--ht-border)',
                  color: 'var(--ht-text)',
                }}
              />
              <button
                onClick={createSession}
                disabled={creating || !newTitle.trim()}
                className="text-sm font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50"
                style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
              >
                {creating ? 'Création...' : 'Créer'}
              </button>
              <button
                onClick={() => { setShowForm(false); setNewTitle('') }}
                className="text-sm px-4 py-2.5 rounded-lg transition-colors"
                style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-xl p-5 animate-pulse"
                style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
                <div className="h-4 rounded w-2/3 mb-3" style={{ backgroundColor: 'var(--ht-border)' }} />
                <div className="h-3 rounded w-1/3" style={{ backgroundColor: 'var(--ht-border)' }} />
              </div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="rounded-xl p-16 text-center"
            style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px dashed var(--ht-border)' }}>
            <p className="text-sm mb-3" style={{ color: 'var(--ht-text-muted)' }}>
              Aucune session pour le moment.
            </p>
            <button onClick={() => setShowForm(true)} className="text-sm transition-colors"
              style={{ color: 'var(--ht-primary)' }}>
              Créer votre première session →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map(session => (
              <div key={session.id} className="rounded-xl p-5 transition-colors"
                style={{ backgroundColor: 'var(--ht-bg-card)', border: '1px solid var(--ht-border)' }}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-sm font-medium leading-tight pr-2" style={{ color: 'var(--ht-text)' }}>
                    {session.title}
                  </h3>
                  <div className="shrink-0 flex items-center gap-1.5">
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={session.status === 'active'
                        ? { backgroundColor: 'rgba(58,242,75,0.1)', color: '#3AF24B' }
                        : { backgroundColor: 'var(--ht-border)', color: 'var(--ht-text-dim)' }
                      }>
                      {session.status === 'active' ? '● Live' : 'Terminée'}
                    </span>
                    {session.status === 'active' && (
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={session.paid
                          ? { backgroundColor: 'rgba(58,242,75,0.1)', color: '#3AF24B' }
                          : { backgroundColor: 'rgba(245,158,11,0.1)', color: '#f59e0b' }
                        }>
                        {session.paid ? 'Débloqué' : '3/10'}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs mb-4" style={{ color: 'var(--ht-text-dim)' }}>
                  {new Date(session.createdAt).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </p>

                <div className="flex gap-2">
                  {session.status === 'active' && (
                    <button
                      onClick={() => {
                        const link = window.location.origin + '/join/' + session.id
                        navigator.clipboard.writeText(link)
                        showToast('Lien copié dans le presse-papier !')
                      }}
                      className="text-xs px-3 py-2 rounded-lg transition-colors"
                      style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
                    >
                      Lien
                    </button>
                  )}
                  {session.status === 'active' && !session.paid && (
                    <Link
                      href={`/admin/payment/${session.id}`}
                      className="text-xs px-3 py-2 rounded-lg transition-colors text-center"
                      style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}
                    >
                      Débloquer 300 FCFA
                    </Link>
                  )}
                  {session.status === 'active' && (
                    <Link
                      href={`/admin/session/${session.id}`}
                      className="flex-1 text-center text-xs font-medium py-2 rounded-lg transition-colors"
                      style={{ backgroundColor: 'var(--ht-primary)', color: '#fff' }}
                    >
                      Rejoindre
                    </Link>
                  )}
                  {session.status === 'active' && (
                    <button
                      onClick={() => closeSession(session.id)}
                      className="text-xs px-3 py-2 rounded-lg transition-colors"
                      style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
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
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium transition-all"
          style={{
            backgroundColor: toast.type === 'success' ? 'rgba(58,242,75,0.15)' : 'rgba(239,68,68,0.15)',
            border: toast.type === 'success' ? '1px solid rgba(58,242,75,0.3)' : '1px solid rgba(239,68,68,0.3)',
            color: toast.type === 'success' ? '#3AF24B' : '#f87171',
          }}
        >
          {toast.type === 'success' ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l4 4 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  )
}