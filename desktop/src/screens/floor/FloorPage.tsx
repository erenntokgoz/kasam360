/**
 * FloorPage.tsx — Masalar ekranı (Faz 17 F6)
 */
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Users, Clock, CalendarCheck, Armchair } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getFloorPlan, type FloorPlanData } from '@services/ipc/contract';
import { useCartStore } from '@stores/useCartStore';
import { useAuthStore } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, HStack, MoneyDisplay, StatusBadge } from '@design-system';

type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';

interface StatusMeta { label: string; icon: LucideIcon; badgeTone: 'success' | 'warning' | 'info' | 'neutral'; }

const STATUS_META: Record<TableStatus, StatusMeta> = {
  AVAILABLE: { label: 'Müsait', icon: Armchair, badgeTone: 'success' },
  OCCUPIED: { label: 'Dolu', icon: Users, badgeTone: 'warning' },
  RESERVED: { label: 'Rezerve', icon: CalendarCheck, badgeTone: 'info' },
};

function statusMeta(status: string): StatusMeta {
  return STATUS_META[status as TableStatus] ?? STATUS_META.AVAILABLE;
}

export default function FloorPage(): JSX.Element {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setActiveTable = useCartStore((s) => s.setActiveTable);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const { data: tables, isLoading, isError } = useQuery({
    queryKey: ['floor-plan', user?.tenantId],
    queryFn: () => getFloorPlan({ tenantId: user?.tenantId ?? '' }),
    enabled: Boolean(user?.tenantId),
    refetchInterval: 15_000,
  });

  function openTable(table: FloorPlanData): void {
    setActiveTable(table.id);
    navigate({ to: '/pos/$tableId', params: { tableId: table.id } });
  }

  return (
    <VStack gap="5">
      <VStack gap="1">
        <Text variant="title1">Masalar</Text>
        <Text variant="subheadline" tone="secondary">Sipariş açmak için masaya dokunun.</Text>
      </VStack>
      {isError && (
        <Text variant="footnote" className="text-danger" role="alert">Masa listesi alınamadı. Bağlantınızı kontrol edin.</Text>
      )}
      {isLoading && !tables && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-36 animate-pulse rounded-lg bg-glass-thin" />
          ))}
        </div>
      )}
      {tables && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {tables.map((table) => {
            const meta = statusMeta(table.status);
            return (
              <LiquidGlass key={table.id} level="regular" radius="lg" padding="p-4" className="cursor-pointer" role="button" tabIndex={0} ariaLabel={`${table.name} — ${meta.label}`} onClick={() => openTable(table)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openTable(table); } }}>
                <VStack gap="3">
                  <HStack gap="2" className="justify-between">
                    <Text variant="headline">{table.name}</Text>
                    <StatusBadge tone={meta.badgeTone} icon={meta.icon}>{meta.label}</StatusBadge>
                  </HStack>
                  {table.status === 'OCCUPIED' && table.openedAt && (
                    <HStack gap="2">
                      <Clock size={14} strokeWidth={1.5} className="text-text-tertiary" />
                      <Text variant="caption1" tone="tertiary">{elapsedLabel(table.openedAt, now)}</Text>
                    </HStack>
                  )}
                  {table.currentTotal > 0 ? (<MoneyDisplay cents={table.currentTotal} variant="callout" />) : (<Text variant="footnote" tone="quaternary">Açık adisyon yok</Text>)}
                </VStack>
              </LiquidGlass>
            );
          })}
        </div>
      )}
    </VStack>
  );

  function elapsedLabel(openedAt: string, now: Date): string {
    const opened = new Date(openedAt);
    const minutes = Math.max(0, Math.floor((now.getTime() - opened.getTime()) / 60_000));
    if (minutes < 60) return `${minutes} dk`;
    const hours = Math.floor(minutes / 60);
    return `${hours} sa ${minutes % 60} dk`;
  }
}