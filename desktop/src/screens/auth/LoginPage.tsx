/**
 * LoginPage.tsx — Kurumsal giriş ekranı (Faz 17 F4)
 */
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { LogIn } from 'lucide-react';
import { loginWithCredentials } from '@services/ipc/contract';
import { useAuthStore, type AuthUser } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, AppleButton, GlassInput } from '@design-system';

export default function LoginPage(): JSX.Element {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const user = await loginWithCredentials({ identifier: identifier.trim(), secret });
      const authUser: AuthUser = { id: user.id, name: user.name, role: user.role, tenantId: user.tenantId };
      login(authUser, '');
      navigate({ to: '/' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş yapılamadı');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <LiquidGlass level="ultra" radius="2xl" className="w-full max-w-md" padding="p-8">
        <VStack gap="6">
          <VStack gap="2">
            <Text variant="title2">KASAM360</Text>
            <Text variant="subheadline" tone="secondary">Devam etmek için hesabınıza giriş yapın.</Text>
          </VStack>
          <form onSubmit={onSubmit}>
            <VStack gap="4">
              <GlassInput label="Kullanıcı adı veya e-posta" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" autoFocus />
              <GlassInput label="Şifre" type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="current-password" />
              {error && (<Text variant="footnote" className="text-danger" role="alert">{error}</Text>)}
              <AppleButton type="submit" variant="primary" size="lg" fullWidth busy={busy} icon={LogIn}>Giriş yap</AppleButton>
            </VStack>
          </form>
        </VStack>
      </LiquidGlass>
    </main>
  );
}