/**
 * EndOfDayPage.tsx — Hesap defteri ekranı (Faz 17 F9)
 */
import { useState } from 'react';
import { Lock } from 'lucide-react';
import { LiquidGlass, Text, VStack, HStack, AppleButton, MoneyDisplay, StatusBadge, GlassModal } from '@design-system';
import { cn } from '@lib/cn';

type Tab = 'OZET' | 'CARI' | 'BORC' | 'GIDER';

const TABS: readonly { id: Tab; label: string }[] = [
  { id: 'OZET', label: 'Özet' },
  { id: 'CARI', label: 'Cari' },
  { id: 'BORC', label: 'Borçlar' },
  { id: 'GIDER', label: 'Giderler' },
];

interface DailySummaryDto {
  totalRevenueCents: number;
  totalOrders: number;
  paymentMethods: Record<string, number>;
}

export default function EndOfDayPage(): JSX.Element {
  const [tab, setTab] = useState<Tab>('OZET');
  const [closeOpen, setCloseOpen] = useState(false);
  const summary: DailySummaryDto | undefined = undefined as DailySummaryDto | undefined;

  return (
    <VStack gap="5">
      <HStack gap="3" className="justify-between">
        <VStack gap="1">
          <Text variant="title1">Hesap Defteri</Text>
          <Text variant="subheadline" tone="secondary">Gün sonu ve cari işlemler.</Text>
        </VStack>
        <AppleButton variant="danger" icon={Lock} onClick={() => setCloseOpen(true)}>Günü kapat</AppleButton>
      </HStack>
      <div className="flex gap-2">
        {TABS.map((item) => (
          <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={cn('h-11 rounded-xs border px-4 text-footnote font-medium', 'transition-colors duration-150 ease-apple', tab === item.id ? 'border-brand bg-brand/15 text-brand' : 'border-border bg-glass-thin text-text-secondary')}>
            {item.label}
          </button>
        ))}
      </div>
      {tab === 'OZET' && summary && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <LiquidGlass level="regular" radius="lg" padding="p-5">
            <VStack gap="2">
              <Text variant="footnote" tone="tertiary">Gün cirosu</Text>
              <MoneyDisplay cents={summary.totalRevenueCents} variant="title2" />
            </VStack>
          </LiquidGlass>
          <LiquidGlass level="regular" radius="lg" padding="p-5">
            <VStack gap="2">
              <Text variant="footnote" tone="tertiary">Adisyon sayısı</Text>
              <Text variant="title2" numeric>{summary.totalOrders}</Text>
            </VStack>
          </LiquidGlass>
          {Object.entries(summary.paymentMethods).map(([method, cents]) => (
            <LiquidGlass key={method} level="regular" radius="lg" padding="p-5">
              <VStack gap="2">
                <Text variant="footnote" tone="tertiary">{method}</Text>
                <MoneyDisplay cents={cents} variant="title2" />
              </VStack>
            </LiquidGlass>
          ))}
        </div>
      )}
      {closeOpen && (
        <GlassModal open onClose={() => setCloseOpen(false)} title="Günü kapat" footer={<HStack gap="3"><AppleButton variant="ghost" onClick={() => setCloseOpen(false)}>Vazgeç</AppleButton><AppleButton variant="danger" onClick={() => setCloseOpen(false)}>Günü kapat</AppleButton></HStack>}>
          <VStack gap="4">
            <StatusBadge tone="warning">Yüksek riskli işlem</StatusBadge>
            <Text variant="subheadline" tone="secondary">Gün kapatma kasayı devreder: açık vardiyalar kapanır ve mutabakat farkı mühürlenir. Bu işlem geri alınamaz.</Text>
          </VStack>
        </GlassModal>
      )}
    </VStack>
  );
}