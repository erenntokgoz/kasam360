/**
 * PinScreen.tsx — Kilit ekranı (Faz 17 F4)
 */
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { loginWithPin } from '@services/ipc/contract';
import { useAuthStore } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, AppleButton, GlassKeypad } from '@design-system';

export default function PinScreen(): JSX.Element {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const unlock = useAuthStore((s) => s.unlock);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onDigit(digit: string): void { setError(null); setPin((prev) => (prev.length >= 6 ? prev : prev + digit)); }
  function onBackspace(): void { setError(null); setPin((prev) => prev.slice(0, -1)); }
  function onClear(): void { setError(null); setPin(''); }

  async function onSubmit(): Promise<void> {
    if (busy || pin.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      await loginWithPin({ pin, tenantId: user?.tenantId });
      unlock();
      navigate({ to: '/floor' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PIN doğrulanamadı');
      setPin('');
    } finally { setBusy(false); }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <LiquidGlass level="ultra" radius="2xl" className="w-full max-w-sm" padding="p-8">
        <VStack gap="6">
          <VStack gap="2">
            <Text variant="title2">Ekran kilitli</Text>
            <Text variant="subheadline" tone="secondary">Devam etmek için PIN kodunuzu girin.</Text>
          </VStack>
          <div className="flex items-center justify-center gap-2" aria-label={`${pin.length} hane girildi`} role="status">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className={index < pin.length ? 'h-2.5 w-2.5 rounded-full bg-brand' : 'h-2.5 w-2.5 rounded-full bg-glass-thick border border-border'} />
            ))}
          </div>
          <GlassKeypad onDigit={onDigit} onBackspace={onBackspace} onClear={onClear} disabled={busy} />
          {error && (<Text variant="footnote" className="text-danger" role="alert">{error}</Text>)}
          <AppleButton variant="primary" size="lg" fullWidth busy={busy} disabled={pin.length === 0} onClick={onSubmit}>Kilidi aç</AppleButton>
        </VStack>
      </LiquidGlass>
    </main>
  );
}