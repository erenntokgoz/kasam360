/**
 * RootShell.tsx — Kök rota kabuğu
 */
import { Suspense } from 'react';
import { Outlet } from '@tanstack/react-router';
import { PageSkeleton } from '@design-system';

export function RootShell(): JSX.Element {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Outlet />
    </Suspense>
  );
}