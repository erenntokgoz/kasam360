/**
 * useAuthStore.ts — Kimlik oturumu (AGENTS.md §6.3)
 */
import { create } from 'zustand';

export interface AuthUser {
  id: string;
  name: string;
  role: string;
  tenantId: string;
}

interface AuthState {
  isAuthenticated: boolean;
  isLocked: boolean;
  user: AuthUser | null;
  token: string | null;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  lock: () => void;
  unlock: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isLocked: false,
  user: null,
  token: null,
  login: (user, token) => set({ isAuthenticated: true, isLocked: false, user, token }),
  logout: () => set({ isAuthenticated: false, isLocked: false, user: null, token: null }),
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false }),
}));