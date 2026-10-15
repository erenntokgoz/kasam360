/**
 * KdsPage.tsx — Mutfak ekranı (Faz 17 F8)
 */
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Flame, Check, BellRing } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, HStack, AppleButton, StatusBadge } from '@design-system';

interface KitchenTicket {
  id: string;
  tableName: string;
  items: { name: string; quantity: number; note?: string }[];
  status: 'NEW' | 'PREPARING' | 'READY';
  openedAt: string;
}

type TicketStatus = KitchenTicket['status'];

interface ColumnMeta {
  status: TicketStatus;
  label: string;
  tone: 'warning' | 'info' | 'success';
  action: { label: string; icon: LucideIcon; next: TicketStatus } | null;
}

const COLUMNS: readonly ColumnMeta[] = [
  { status: 'NEW', label: 'Yeni', tone: 'warning', action: { label: 'Hazırla', icon: Flame, next: 'PREPARING' } },
  { status: 'PREPARING', label: 'Hazırlanıyor', tone: 'info', action: { label: 'Hazır', icon: Check, next: 'READY' } },
  { status: 'READY', label: 'Hazır', tone: 'success', action: null },
];

export default function KdsPage(): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const { data: tickets } = useQuery({
    queryKey: ['kds-tickets', user?.tenantId],
    queryFn: async (): Promise<KitchenTicket[]> => [],
    refetchInterval: 10_000,
  });

  const statusMutation = useMutation({
    mutationFn: (_input: { ticketId: string; status: TicketStatus }) => Promise.resolve(void 0),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['kds-tickets'] }); },
  });

  const all = tickets ?? [];

  return (
    <div className="grid h-[calc(100vh-7rem)] grid-cols-3 gap-4">
      {COLUMNS.map((column) => {
        const columnTickets = all.filter((ticket) => ticket.status === column.status);
        return (
          <VStack key={column.status} gap="3" className="min-h-0">
            <HStack gap="2" className="px-1">
              <Text variant="headline">{column.label}</Text>
              <StatusBadge tone="neutral">{columnTickets.length}</StatusBadge>
            </HStack>
            <div className="flex-1 overflow-y-auto">
              <VStack gap="3">
                {columnTickets.length === 0 && (<Text variant="footnote" tone="quaternary" className="px-1">Fiş yok</Text>)}
                {columnTickets.map((ticket) => (
                  <LiquidGlass key={ticket.id} level="regular" radius="md" padding="p-4">
                    <VStack gap="3">
                      <HStack gap="2" className="justify-between">
                        <Text variant="headline">{ticket.tableName}</Text>
                        <HStack gap="1">
                          <BellRing size={14} strokeWidth={1.5} className="text-text-tertiary" />
                          <Text variant="caption1" tone="tertiary">{waitLabel(ticket.openedAt, now)}</Text>
                        </HStack>
                      </HStack>
                      <VStack gap="1">
                        {ticket.items.map((item, index) => (
                          <HStack key={index} gap="2" className="justify-between">
                            <Text variant="subheadline">{item.name}</Text>
                            <Text variant="subheadline" numeric>× {item.quantity}</Text>
                          </HStack>
                        ))}
                      </VStack>
                      {column.action && (<AppleButton variant="primary" size="sm" fullWidth icon={column.action.icon} busy={statusMutation.isPending} onClick={() => statusMutation.mutate({ ticketId: ticket.id, status: column.action!.next })}>{column.action.label}</AppleButton>)}
                    </VStack>
                  </LiquidGlass>
                ))}
              </VStack>
            </div>
          </VStack>
        );
      })}
    </div>
  );
}

function waitLabel(openedAt: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(openedAt).getTime()) / 60_000));
  if (minutes < 1) return 'şimdi';
  return `${minutes} dk`;
}