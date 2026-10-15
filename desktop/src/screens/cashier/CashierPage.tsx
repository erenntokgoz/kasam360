/**
 * CashierPage.tsx — Kasa ekranı (Faz 17 F8)
 */
import { useState, type ChangeEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowDownToLine, ArrowUpFromLine, Play } from 'lucide-react';
import { useAuthStore } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, HStack, AppleButton, GlassInput, MoneyDisplay, StatusBadge } from '@design-system';

interface ShiftDto {
  id: string;
  cashierId: string;
  cashierName?: string | null;
  openedAt: string;
  closedAt?: string | null;
  openingCash: number;
  closingCash?: number | null;
  status: string;
}

export default function CashierPage(): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [openingCash, setOpeningCash] = useState('');
  const [movement, setMovement] = useState('');
  const [error, setError] = useState<string | null>(null);

  const tenantId = user?.tenantId ?? '';
  const cashierId = user?.id ?? '';

  const shiftQuery = useQuery({
    queryKey: ['active-shift', cashierId, tenantId],
    queryFn: async (): Promise<ShiftDto | null> => null,
    enabled: Boolean(cashierId && tenantId),
    refetchInterval: 30_000,
  });

  const shift: ShiftDto | null = shiftQuery.data ?? null;

  const openShiftMutation = useMutation({
    mutationFn: async () => { /* F3 */ },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['active-shift'] }); setOpeningCash(''); },
    onError: (err: Error) => setError(err.message),
  });

  const cashMovementMutation = useMutation({
    mutationFn: async () => {
      if (!shift) throw new Error('Açık vardiya yok');
      /* F3 */
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['active-shift'] }); setMovement(''); },
    onError: (err: Error) => setError(err.message),
  });

  return (
    <VStack gap="5">
      <VStack gap="1">
        <Text variant="title1">Kasa</Text>
        <Text variant="subheadline" tone="secondary">Vardiya ve kasa hareketleri.</Text>
      </VStack>
      {error && (<Text variant="footnote" className="text-danger" role="alert">{error}</Text>)}
      <LiquidGlass level="regular" radius="lg" padding="p-5">
        <VStack gap="4">
          <HStack gap="3" className="justify-between">
            <Text variant="headline">Vardiya</Text>
            {shift ? (<StatusBadge tone="success">Açık</StatusBadge>) : (<StatusBadge tone="warning">Kapalı</StatusBadge>)}
          </HStack>
          {shift ? (
            <VStack gap="3">
              <HStack gap="3" className="justify-between">
                <Text variant="footnote" tone="tertiary">Açılış bakiyesi</Text>
                <MoneyDisplay cents={shift.openingCash} variant="subheadline" />
              </HStack>
              {shift.cashierName && (<HStack gap="3" className="justify-between"><Text variant="footnote" tone="tertiary">Kasiyer</Text><Text variant="subheadline">{shift.cashierName}</Text></HStack>)}
              <GlassInput label="Hareket tutarı (₺)" inputMode="decimal" value={movement} onChange={(e: ChangeEvent<HTMLInputElement>) => setMovement(e.target.value)} />
              <HStack gap="3">
                <AppleButton variant="secondary" icon={ArrowDownToLine} busy={cashMovementMutation.isPending} disabled={!movement} onClick={() => cashMovementMutation.mutate()}>Para girişi</AppleButton>
                <AppleButton variant="danger" icon={ArrowUpFromLine} busy={cashMovementMutation.isPending} disabled={!movement} onClick={() => cashMovementMutation.mutate()}>Para çıkışı</AppleButton>
              </HStack>
            </VStack>
          ) : (
            <VStack gap="3">
              <Text variant="footnote" tone="tertiary">Tahsilat yapmadan önce vardiya açın.</Text>
              <GlassInput label="Açılış bakiyesi (₺)" inputMode="decimal" value={openingCash} onChange={(e: ChangeEvent<HTMLInputElement>) => setOpeningCash(e.target.value)} />
              <AppleButton variant="primary" icon={Play} busy={openShiftMutation.isPending} onClick={() => openShiftMutation.mutate()}>Vardiya aç</AppleButton>
            </VStack>
          )}
        </VStack>
      </LiquidGlass>
    </VStack>
  );
}