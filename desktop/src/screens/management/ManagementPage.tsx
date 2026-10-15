/**
 * ManagementPage.tsx — Yönetim ekranı (Faz 17 F10)
 */
import { useState } from 'react';
import { LiquidGlass, Text, VStack, HStack, MoneyDisplay, StatusBadge } from '@design-system';
import { cn } from '@lib/cn';

type Tab = 'URUN' | 'KATEGORI' | 'PERSONEL' | 'MODIFIER' | 'RAPOR';

const TABS: readonly { id: Tab; label: string }[] = [
  { id: 'URUN', label: 'Ürünler' },
  { id: 'KATEGORI', label: 'Kategoriler' },
  { id: 'PERSONEL', label: 'Personel' },
  { id: 'MODIFIER', label: 'Modifier' },
  { id: 'RAPOR', label: 'Raporlar' },
];

interface ManagementProduct {
  id: string;
  name: string;
  price: number;
  categoryId?: string | null;
  isActive: boolean;
}

interface StaffDto {
  id: string;
  name: string;
  role: string;
  isActive: boolean;
  salaryCents?: number | null;
}

interface ModifierGroup {
  id: string;
  name: string;
}

interface SalesReportDto {
  totalRevenueCents: number;
  totalOrders: number;
  paymentMethods: Record<string, number>;
}

interface ShiftReportRowDto {
  id: string;
  cashierName?: string | null;
  totalRevenueCents: number;
}

interface ReceiptReportRowDto {
  id: string;
  receiptNo?: string | null;
  totalCents: number;
}

export default function ManagementPage(): JSX.Element {
  const [tab, setTab] = useState<Tab>('URUN');

  const products: ManagementProduct[] = [];
  const staff: StaffDto[] = [];
  const modifiers: ModifierGroup[] = [];
  const sales: SalesReportDto | undefined = undefined as SalesReportDto | undefined;
  const shifts: ShiftReportRowDto[] = [];
  const receipts: ReceiptReportRowDto[] = [];

  return (
    <VStack gap="5">
      <VStack gap="1">
        <Text variant="title1">Yönetim</Text>
        <Text variant="subheadline" tone="secondary">Menü, personel ve modifier yönetimi.</Text>
      </VStack>
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((item) => (
          <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={cn('h-11 shrink-0 rounded-xs border px-4 text-footnote font-medium', 'transition-colors duration-150 ease-apple', tab === item.id ? 'border-brand bg-brand/15 text-brand' : 'border-border bg-glass-thin text-text-secondary')}>
            {item.label}
          </button>
        ))}
      </div>
      {tab === 'URUN' && (
        <VStack gap="3">
          {products.map((product) => (
            <LiquidGlass key={product.id} level="regular" radius="md" padding="p-4">
              <HStack gap="3" className="justify-between">
                <Text variant="subheadline">{product.name}</Text>
                <HStack gap="2">
                  <StatusBadge tone={product.isActive ? 'success' : 'neutral'}>{product.isActive ? 'Aktif' : 'Pasif'}</StatusBadge>
                  <MoneyDisplay cents={product.price} variant="subheadline" />
                </HStack>
              </HStack>
            </LiquidGlass>
          ))}
        </VStack>
      )}
      {tab === 'PERSONEL' && (
        <VStack gap="3">
          {staff.map((member) => (
            <LiquidGlass key={member.id} level="regular" radius="md" padding="p-4">
              <HStack gap="3" className="justify-between">
                <VStack gap="1">
                  <Text variant="subheadline">{member.name}</Text>
                  <Text variant="caption1" tone="tertiary">{member.role}</Text>
                </VStack>
                <HStack gap="2">
                  <StatusBadge tone={member.isActive ? 'success' : 'neutral'}>{member.isActive ? 'Aktif' : 'Pasif'}</StatusBadge>
                  {member.salaryCents != null && (<MoneyDisplay cents={member.salaryCents} variant="caption1" tone="muted" />)}
                </HStack>
              </HStack>
            </LiquidGlass>
          ))}
        </VStack>
      )}
      {tab === 'MODIFIER' && (
        <VStack gap="3">
          {modifiers.map((group) => (<LiquidGlass key={group.id} level="regular" radius="md" padding="p-4"><Text variant="subheadline">{group.name}</Text></LiquidGlass>))}
        </VStack>
      )}
      {tab === 'RAPOR' && (
        <VStack gap="4">
          {sales && (
            <div className="grid grid-cols-2 gap-4">
              <LiquidGlass level="regular" radius="lg" padding="p-5">
                <VStack gap="2">
                  <Text variant="footnote" tone="tertiary">Dönem cirosu</Text>
                  <MoneyDisplay cents={sales.totalRevenueCents} variant="title2" />
                </VStack>
              </LiquidGlass>
              <LiquidGlass level="regular" radius="lg" padding="p-5">
                <VStack gap="2">
                  <Text variant="footnote" tone="tertiary">Adisyon</Text>
                  <Text variant="title2" numeric>{sales.totalOrders}</Text>
                </VStack>
              </LiquidGlass>
            </div>
          )}
          {shifts.length > 0 && (
            <LiquidGlass level="thin" radius="lg" padding="p-5">
              <VStack gap="3">
                <Text variant="headline">Vardiyalar</Text>
                <VStack gap="2">
                  {shifts.map((row) => (
                    <HStack key={row.id} gap="3" className="justify-between">
                      <Text variant="subheadline" tone="secondary">{row.cashierName ?? 'Kasiyer'}</Text>
                      <MoneyDisplay cents={row.totalRevenueCents} variant="subheadline" />
                    </HStack>
                  ))}
                </VStack>
              </VStack>
            </LiquidGlass>
          )}
          {receipts.length > 0 && (
            <LiquidGlass level="thin" radius="lg" padding="p-5">
              <VStack gap="3">
                <Text variant="headline">Fişler</Text>
                <VStack gap="2">
                  {receipts.map((row) => (
                    <HStack key={row.id} gap="3" className="justify-between">
                      <Text variant="subheadline" tone="secondary">{row.receiptNo ?? row.id}</Text>
                      <MoneyDisplay cents={row.totalCents} variant="subheadline" />
                    </HStack>
                  ))}
                </VStack>
              </VStack>
            </LiquidGlass>
          )}
        </VStack>
      )}
    </VStack>
  );
}