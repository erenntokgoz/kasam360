/**
 * AppShell.tsx — Uygulama kabuğu (AGENTS.md §4.10)
 */
import { useEffect } from 'react';
import { Outlet, useNavigate } from '@tanstack/react-router';
import { FloatingSidebar } from '@design-system/layout/FloatingSidebar';
import { FloatingTopBar } from '@design-system/layout/FloatingTopBar';
import { navigableViews, isKnownRole, defaultViewFor, type AppView, type Role } from '@services/rbac/rbac';
import { useAuthStore } from '@stores/useAuthStore';

function routeFor(view: AppView): string {
  switch (view) {
    case 'FLOOR': return 'floor';
    case 'KDS': return 'kds';
    case 'CASHIER': return 'cashier';
    case 'END_OF_DAY': return 'end-of-day';
    case 'OWNER_DASHBOARD': return 'owner';
    case 'MANAGEMENT': return 'management';
    case 'PLATFORM': return 'platform';
    default: return 'floor';
  }
}

export default function AppShell(): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const lock = useAuthStore((s) => s.lock);
  const navigate = useNavigate();

  const role: Role | null = user && isKnownRole(user.role) ? (user.role as Role) : null;
  const visibleViews: readonly AppView[] = role ? navigableViews(role) : [];

  useEffect(() => {
    if (!role) { navigate({ to: '/login' }); return; }
    const home = defaultViewFor(role);
    if (home) {
      const hash = window.location.hash;
      if (hash === '#/' || hash === '#' || hash === '') {
        navigate({ to: `/${routeFor(home)}` });
      }
    }
  }, [role, navigate]);

  return (
    <div className="flex min-h-screen gap-4 p-4">
      <FloatingSidebar visibleViews={visibleViews} />
      <div className="flex flex-1 flex-col gap-4">
        <FloatingTopBar userName={user?.name} userRole={user?.role} onLock={lock} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}