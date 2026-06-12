import Link from 'next/link'
import { useRouter } from 'next/router'
import { createClient } from '@supabase/supabase-js'
import HouetorTeachLogo from './HouetorTeachLogo'
import { Profile } from '../types/interfaces'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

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
    <nav style={{ backgroundColor: 'var(--ht-bg-nav)', borderBottom: '1px solid var(--ht-border)' }}
      className="sticky top-0 z-40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <HouetorTeachLogo size="sm" />
          {profile && (
            <div className="flex items-center gap-1">
              <Link
                href="/admin/dashboard"
                className="text-sm px-3 py-1.5 rounded-lg transition-colors"
                style={{
                  color: currentPage === 'dashboard' ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                  backgroundColor: currentPage === 'dashboard' ? 'var(--ht-border)' : 'transparent'
                }}
              >
                Dashboard
              </Link>
              <Link
                href="/admin/sessions"
                className="text-sm px-3 py-1.5 rounded-lg transition-colors"
                style={{
                  color: currentPage === 'sessions' ? 'var(--ht-text)' : 'var(--ht-text-muted)',
                  backgroundColor: currentPage === 'sessions' ? 'var(--ht-border)' : 'transparent'
                }}
              >
                Sessions
              </Link>
            </div>
          )}
        </div>

        {profile && (
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium" style={{ color: 'var(--ht-text)' }}>{profile.fullName}</p>
              <p className="text-xs capitalize" style={{ color: 'var(--ht-text-muted)' }}>
                {profile.role.replace('_', ' ')}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--ht-text-muted)', border: '1px solid var(--ht-border)' }}
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}