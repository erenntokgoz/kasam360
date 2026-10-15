/**
 * PlatformPage.tsx — Platform ekranı (Faz 17 F12)
 */
import { useState } from 'react';
import { Building2, GitBranch, ShieldCheck } from 'lucide-react';
import { LiquidGlass, Text, VStack, HStack, AppleButton, GlassInput, StatusBadge, Icon } from '@design-system';
import { cn } from '@lib/cn';

type Tab = 'TENANT' | 'SUBE' | 'DENETIM';

const TABS: readonly { id: Tab; label: string; icon: typeof Building2 }[] = [
  { id: 'TENANT', label: 'İşletmeler', icon: Building2 },
  { id: 'SUBE', label: 'Şubeler', icon: GitBranch },
  { id: 'DENETIM', label: 'Denetim', icon: ShieldCheck },
];

interface TenantDto { id: string; name: string; isActive: boolean; }
interface BranchDto { id: string; name: string; isActive: boolean; }
interface PlatformAuditLogDto { id: string; action: string; actorId?: string | null; createdAt: string; sealed: boolean; }

export default function PlatformPage(): JSX.Element {
  const [tab, setTab] = useState<Tab>('TENANT');
  const [newTenantName, setNewTenantName] = useState('');
  const [error] = useState<string | null>(null);

  const tenants: TenantDto[] = [];
  const branches: BranchDto[] = [];
  const auditLogs: PlatformAuditLogDto[] = [];

  return (
    <VStack gap="5">
      <VStack gap="1">
        <Text variant="title1">Platform</Text>
        <Text variant="subheadline" tone="secondary">İşletme ve şube yönetimi.</Text>
      </VStack>
      {error && (<Text variant="footnote" className="text-danger" role="alert">{error}</Text>)}
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((item) => (
          <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={cn('flex h-11 shrink-0 items-center gap-2 rounded-xs border px-4 text-footnote font-medium', 'transition-colors duration-150 ease-apple', tab === item.id ? 'border-brand bg-brand/15 text-brand' : 'border-border bg-glass-thin text-text-secondary')}>
            <Icon icon={item.icon} size="sm" />{item.label}
          </button>
        ))}
      </div>
      {tab === 'TENANT' && (
        <VStack gap="4">
          <LiquidGlass level="regular" radius="md" padding="p-4">
            <HStack gap="3">
              <GlassInput label="Yeni şirket adı" value={newTenantName} onChange={(e) => setNewTenantName(e.target.value)} wrapperClassName="flex-1" />
              <AppleButton variant="primary" disabled={newTenantName.trim() === ''} onClick={() => {}}>Ekle</AppleButton>
            </HStack>
          </LiquidGlass>
          <VStack gap="3">
            {tenants.map((tenant) => (
              <LiquidGlass key={tenant.id} level="regular" radius="md" padding="p-4">
                <HStack gap="3" className="justify-between">
                  <Text variant="subheadline">{tenant.name}</Text>
                  <StatusBadge tone={tenant.isActive ? 'success' : 'neutral'}>{tenant.isActive ? 'Aktif' : 'Askıda'}</StatusBadge>
                </HStack>
              </LiquidGlass>
            ))}
          </VStack>
        </VStack>
      )}
      {tab === 'SUBE' && (
        <VStack gap="3">
          {branches.map((branch) => (
            <LiquidGlass key={branch.id} level="regular" radius="md" padding="p-4">
              <HStack gap="3" className="justify-between">
                <Text variant="subheadline">{branch.name}</Text>
                <StatusBadge tone={branch.isActive ? 'success' : 'neutral'}>{branch.isActive ? 'Aktif' : 'Arşivli'}</StatusBadge>
              </HStack>
            </LiquidGlass>
          ))}
        </VStack>
      )}
      {tab === 'DENETIM' && (
        <VStack gap="3">
          {auditLogs.map((log) => (
            <LiquidGlass key={log.id} level="regular" radius="md" padding="p-4">
              <HStack gap="3" className="justify-between">
                <VStack gap="1">
                  <Text variant="subheadline">{log.action}</Text>
                  <Text variant="caption1" tone="tertiary">{log.actorId ?? 'Sistem'}</Text>
                </VStack>
                {log.sealed && <StatusBadge tone="info">Mühürlü</StatusBadge>}
              </HStack>
            </LiquidGlass>
          ))}
        </VStack>
      )}
    </VStack>
  );
}