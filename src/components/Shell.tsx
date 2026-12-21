import Link from 'next/link';
import { BookOpen, LogOut } from 'lucide-react';
import type { User } from '@prisma/client';
import { logoutAction } from '@/lib/auth/actions';
import { SidePanel } from './SidePanel';
import { RubricGuide } from './RubricGuide';
import { NavLinks } from './NavLinks';
import wordmark from './thenudge-wordmark.png';

export function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const isAdmin = user.role === 'ADMIN';
  const home = isAdmin ? '/admin' : '/jury';
  const items = isAdmin
    ? [
        { href: '/admin', label: 'admin view' },
        { href: '/admin/jury-view', label: 'jury view' },
        { href: '/admin/settings', label: 'settings' },
      ]
    : [{ href: '/jury', label: 'organisations' }];

  return (
    <>
      <header className="header">
        <div className="header-left">
          <Link href={home} className="brand" aria-label="Digital Naukri Challenge home">
            <img className="brand-logo" src={wordmark.src} alt="The/Nudge" width={wordmark.width} height={wordmark.height} />
            <span className="brand-name">Digital Naukri Challenge</span>
          </Link>
          <NavLinks items={items} />
        </div>
        <div className="header-right">
          {isAdmin && (
            <SidePanel label="scoring guide" title="scoring guide" icon={<BookOpen size={14} strokeLinejoin="miter" strokeLinecap="square" />}>
              <RubricGuide />
            </SidePanel>
          )}
          <div className="who">
            <span className="who-name" title={user.name}>{user.name}</span>
            <span className="pill">{isAdmin ? 'admin' : 'jury'}</span>
            <form action={logoutAction}>
              <button type="submit" className="btn ghost sm" aria-label="log out">
                <LogOut size={14} strokeLinejoin="miter" strokeLinecap="square" />
                <span className="btn-label">log out</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
