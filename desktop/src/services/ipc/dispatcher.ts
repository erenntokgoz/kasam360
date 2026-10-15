/**
 * dispatcher.ts — IPC tek giriş noktası (AGENTS.md §6.3 services/ipc/)
 */

import { invoke } from '@tauri-apps/api/core';

export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export class IpcError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = 'IpcError';
  }
}

export async function ipc<T>(command: string, payload?: Record<string, unknown>): Promise<T> {
  if (isTauri()) {
    try {
      return await invoke<T>(command, payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new IpcError('IPC_FAILED', `${command}: ${message}`);
    }
  }
  const mock = mocks.get(command);
  if (mock) {
    return (await mock(payload)) as T;
  }
  throw new IpcError('NO_MOCK', `Tarayıcı modunda '${command}' için mock kayıtlı değil`);
}

const mocks = new Map<string, (payload?: Record<string, unknown>) => unknown>();

export function registerMock(command: string, handler: (payload?: Record<string, unknown>) => unknown): void {
  mocks.set(command, handler);
}

export async function ipcBestEffort(command: string, payload?: Record<string, unknown>): Promise<void> {
  try { await ipc(command, payload); } catch { /* best-effort */ }
}