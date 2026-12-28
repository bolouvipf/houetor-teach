// components/Navbar.tsx
import Link from 'next/link'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase/client'
import HouetorTeachLogo from './HouetorTeachLogo'
import { Profile } from '../types/interfaces'

interface NavbarProps {
  profile?: Profile | null
  currentPage?: 'dashboard' | 'sessions'
}

export default function Navbar({ profile, currentPage }: NavbarProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b void-glass"
      style={{ height: '72px' }}
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-4">
          <HouetorTeachLogo size="sm" showText />
        </div>

        <div className="hidden md:flex items-center gap-3">
          {profile ? (
            <>
              <Link
                href="/admin/dashboard"
                className="void-btn-ghost px-4 py-2 text-[11px]"
                style={{
                  color: currentPage === 'dashboard' ? '#00f3ff' : 'rgba(138,138,154,0.8)',
                  borderColor: currentPage === 'dashboard' ? '#00f3ff' : 'rgba(0,243,255,0.2)',
                  backgroundColor: currentPage === 'dashboard' ? 'rgba(0,243,255,0.1)' : 'transparent',
                }}
              >
                Dashboard
              </Link>
              <Link
                href="/admin/sessions"
                className="void-btn-ghost px-4 py-2 text-[11px]"
                style={{
                  color: currentPage === 'sessions' ? '#00f3ff' : 'rgba(138,138,154,0.8)',
                  borderColor: currentPage === 'sessions' ? '#00f3ff' : 'rgba(0,243,255,0.2)',
                  backgroundColor: currentPage === 'sessions' ? 'rgba(0,243,255,0.1)' : 'transparent',
                }}
              >
                Sessions
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="void-btn-ghost px-5 py-2 text-[11px]"
              >
                Connexion
              </Link>
              <Link
                href="/auth/register"
                className="void-btn px-5 py-2 text-[11px]"
              >
                S'inscrire
              </Link>
            </>
          )}
        </div>

        {profile && (
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end text-right">
              <span className="text-sm font-semibold void-text-cyan">{profile.fullName}</span>
              <span className="text-[10px] void-text-muted tracking-wider uppercase">
                {profile.role}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="void-btn-ghost px-4 py-2 text-[11px]"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
