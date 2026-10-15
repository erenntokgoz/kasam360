/**
 * routeTree.ts — Rota ağacı (AGENTS.md §14 Faz 17 sırası)
 */
import { createRootRoute, createRoute } from '@tanstack/react-router';
import React from 'react';
import { NotFoundPage } from '@design-system/layout/NotFoundPage';
import { RootShell } from './RootShell';

const rootRoute = createRootRoute({ component: RootShell });

function lazyScreen<T extends React.ComponentType>(importer: () => Promise<{ default: T }>) {
  return React.lazy(importer);
}

const LoginPage = lazyScreen(() => import('@screens/auth/LoginPage'));
const PinScreen = lazyScreen(() => import('@screens/auth/PinScreen'));
const AppShell = lazyScreen(() => import('@app/AppShell'));
const FloorPage = lazyScreen(() => import('@screens/floor/FloorPage'));
const PosPage = lazyScreen(() => import('@screens/pos/PosPage'));
const KdsPage = lazyScreen(() => import('@screens/kds/KdsPage'));
const CashierPage = lazyScreen(() => import('@screens/cashier/CashierPage'));
const EndOfDayPage = lazyScreen(() => import('@screens/end-of-day/EndOfDayPage'));
const OwnerPage = lazyScreen(() => import('@screens/owner/OwnerPage'));
const ManagementPage = lazyScreen(() => import('@screens/management/ManagementPage'));
const PlatformPage = lazyScreen(() => import('@screens/platform/PlatformPage'));

const loginRoute = createRoute({ getParentRoute: () => rootRoute, path: '/login', component: LoginPage });
const lockRoute = createRoute({ getParentRoute: () => rootRoute, path: '/lock', component: PinScreen });
const appRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: AppShell });
const floorRoute = createRoute({ getParentRoute: () => appRoute, path: 'floor', component: FloorPage });
const posRoute = createRoute({ getParentRoute: () => appRoute, path: 'pos/$tableId', component: PosPage });
const kdsRoute = createRoute({ getParentRoute: () => appRoute, path: 'kds', component: KdsPage });
const cashierRoute = createRoute({ getParentRoute: () => appRoute, path: 'cashier', component: CashierPage });
const endOfDayRoute = createRoute({ getParentRoute: () => appRoute, path: 'end-of-day', component: EndOfDayPage });
const ownerRoute = createRoute({ getParentRoute: () => appRoute, path: 'owner', component: OwnerPage });
const managementRoute = createRoute({ getParentRoute: () => appRoute, path: 'management', component: ManagementPage });
const platformRoute = createRoute({ getParentRoute: () => rootRoute, path: '/platform', component: PlatformPage });
const notFoundRoute = createRoute({ getParentRoute: () => rootRoute, path: '*', component: NotFoundPage });

export const routeTree = rootRoute.addChildren([
  loginRoute, lockRoute,
  appRoute.addChildren([floorRoute, posRoute, kdsRoute, cashierRoute, endOfDayRoute, ownerRoute, managementRoute]),
  platformRoute, notFoundRoute,
]);