/**
 * main.tsx — Uygulama girişi (AGENTS.md §6.2 stack)
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { routeTree } from './app/routeTree';
import { registerDevMocks } from '@services/ipc/mocks';
import './index.css';

registerDevMocks();

if (import.meta.env.DEV && typeof window !== 'undefined') {
  import('@stores/useAuthStore').then(({ useAuthStore }) => {
    (window as unknown as { __kasamAuth?: typeof useAuthStore }).__kasamAuth = useAuthStore;
    const params = new URLSearchParams(window.location.search);
    if (params.get('e2e_owner') === '1') {
      useAuthStore.getState().login(
        { id: 'usr_owner', name: 'Eren Tokgoz', role: 'OWNER', tenantId: 'tnt_01' },
        ''
      );
    }
  });
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register { router: typeof router; }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster position="top-center" richColors closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);