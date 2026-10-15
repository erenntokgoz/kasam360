/**
 * OwnerPage.tsx — İşletme ekranı (Faz 17 F10)
 */
import { TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { LiquidGlass, Text, VStack, HStack, MoneyDisplay, Icon, StatusBadge } from '@design-system';

interface DailySummaryDto {
  totalRevenueCents: number;
  totalOrders: number;
  paymentMethods: Record<string, number>;
}

export default function OwnerPage(): JSX.Element {
  const summary: DailySummaryDto | undefined = undefined as DailySummaryDto | undefined;

  return (
    <VStack gap="5">
      <VStack gap="1">
        <Text variant="title1">İşletme</Text>
        <Text variant="subheadline" tone="secondary">Bugünün durumu ve yönetime kısayollar.</Text>
      </VStack>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <LiquidGlass level="regular" radius="lg" padding="p-5">
          <VStack gap="3">
            <HStack gap="2">
              <Icon icon={TrendingUp} />
              <Text variant="footnote" tone="tertiary">Gün cirosu</Text>
            </HStack>
            {summary && <MoneyDisplay cents={summary.totalRevenueCents} variant="title2" />}
          </VStack>
        </LiquidGlass>
        <LiquidGlass level="regular" radius="lg" padding="p-5">
          <VStack gap="3">
            <HStack gap="2">
              <Icon icon={Users} />
              <Text variant="footnote" tone="tertiary">Adisyon</Text>
            </HStack>
            {summary && (<Text variant="title2" numeric>{summary.totalOrders}</Text>)}
          </VStack>
        </LiquidGlass>
        <LiquidGlass level="regular" radius="lg" padding="p-5">
          <VStack gap="3">
            <HStack gap="2">
              <Icon icon={AlertTriangle} />
              <Text variant="footnote" tone="tertiary">Uyarılar</Text>
            </HStack>
            <StatusBadge tone="success">Temiz</StatusBadge>
          </VStack>
        </LiquidGlass>
      </div>
      {summary && Object.keys(summary.paymentMethods).length > 0 && (
        <LiquidGlass level="thin" radius="lg" padding="p-5">
          <VStack gap="3">
            <Text variant="headline">Ödeme dağılımı</Text>
            <VStack gap="2">
              {Object.entries(summary.paymentMethods).map(([method, cents]) => (
                <HStack key={method} gap="3" className="justify-between">
                  <Text variant="subheadline" tone="secondary">{method}</Text>
                  <MoneyDisplay cents={cents} variant="subheadline" />
                </HStack>
              ))}
            </VStack>
          </VStack>
        </LiquidGlass>
      )}
    </VStack>
  );
}