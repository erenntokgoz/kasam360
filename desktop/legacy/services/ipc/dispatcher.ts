/**
 * dispatcher.ts — Tipi IPC sarmalayıcı (AGENTS.md §6.3)
 *
 * Frontend'den backend'e tek giriş noktası.
 * `invoke` sarmalayıcı: tipli, mock-ready, hata ayrımı.
 *
 * Kapsam (pilot): yalnızca `auth_login_credentials`.
 * Yeni IPC komutu ekleme (Faz 17 boyunca dondurulmuş).
 */

import { invoke } from '@tauri-apps/api/core';

/** Backend'den dönebilecek hata kodları — hata ayrımı için. */
export const AuthErrorCodes = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  LICENSE_INVALID: 'LICENSE_INVALID',
  UNAUTHORIZED: 'UNAUTHORIZED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
} as const;

export type AuthErrorCode = (typeof AuthErrorCodes)[keyof typeof AuthErrorCodes];

/** Backend auth_login_credentials sözleşmesi. */
export interface LoginCredentialsInput {
  identifier: string;
  secret: string;
  licenseKey?: string;
}

/** Backend auth_login_credentials sonucu. */
export interface LoginCredentialsResult {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    name: string;
    role: string;
    tenantId: string;
  };
  error?: AuthErrorCode;
  retryAfterSeconds?: number;
}

/** Backend hata paketi — hata ayrımı için. */
export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message: string,
    public readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/** Rate-limit hatası —-canlı geri sayım için. */
export class RateLimitError extends AuthError {
  constructor(message: string, retryAfterSeconds: number) {
    super(AuthErrorCodes.RATE_LIMIT_EXCEEDED, message, retryAfterSeconds);
    this.name = 'RateLimitError';
  }
}

/** Kimlik hatası. */
export class InvalidCredentialsError extends AuthError {
  constructor(message: string = 'Geçersiz kimlik bilgileri') {
    super(AuthErrorCodes.INVALID_CREDENTIALS, message);
    this.name = 'InvalidCredentialsError';
  }
}

/** Lisans hatası. */
export class LicenseInvalidError extends AuthError {
  constructor(message: string = 'Lisans anahtarı geçersiz') {
    super(AuthErrorCodes.LICENSE_INVALID, message);
    this.name = 'LicenseInvalidError';
  }
}

/**
 * `auth_login_credentials` IPC komutunu çağıran tipi sarmalayıcı.
 *
 * Hata ayrımı: backend `Err` döndüğünde `0` dönmez, hata yukarı taşınır
 * (AGENTS.md §3.4 — finansal okumalarda `unwrap_or(0)` YASAK).
 */
export async function loginCredentials(
  input: LoginCredentialsInput
): Promise<LoginCredentialsResult> {
  // Girdi doğrulaması — backend'e gitmeden önce.
  if (!input.identifier || input.identifier.trim() === '') {
    throw new AuthError(
      AuthErrorCodes.VALIDATION_ERROR,
      'Kullanıcı adı veya e-posta zorunludur'
    );
  }
  if (!input.secret || input.secret.trim() === '') {
    throw new AuthError(AuthErrorCodes.VALIDATION_ERROR, 'Şifre zorunludur');
  }

  const result = await invoke<LoginCredentialsResult>('auth_login_credentials', {
    identifier: input.identifier.trim(),
    secret: input.secret,
    licenseKey: input.licenseKey?.trim() || undefined,
  });

  if (!result.success && result.error) {
    switch (result.error) {
      case AuthErrorCodes.RATE_LIMIT_EXCEEDED:
        throw new RateLimitError(
          `Çok fazla deneme — ${result.retryAfterSeconds ?? 30} saniye bekleyin`,
          result.retryAfterSeconds ?? 30
        );
      case AuthErrorCodes.INVALID_CREDENTIALS:
        throw new InvalidCredentialsError();
      case AuthErrorCodes.LICENSE_INVALID:
        throw new LicenseInvalidError();
      case AuthErrorCodes.UNAUTHORIZED:
        throw new AuthError(AuthErrorCodes.UNAUTHORIZED, 'Yetki yok');
      default:
        throw new AuthError(result.error, 'Giriş yapılamadı');
    }
  }

  return result;
}

/** Mock-ready: tarayıcı modunda Tauri yoksa mock döndür. */
export function createMockDispatcher(
  mockResult: Partial<LoginCredentialsResult>
): () => Promise<LoginCredentialsResult> {
  return async () => {
    if (typeof window !== 'undefined' && !('__TAURI_INTERNALS__' in window)) {
      return {
        success: mockResult.success ?? false,
        token: mockResult.token,
        user: mockResult.user,
        error: mockResult.error,
        retryAfterSeconds: mockResult.retryAfterSeconds,
      } as LoginCredentialsResult;
    }
    return loginCredentials({
      identifier: '',
      secret: '',
    });
  };
}