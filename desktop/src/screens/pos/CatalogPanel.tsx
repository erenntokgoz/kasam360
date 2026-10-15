/**
 * CatalogPanel.tsx — POS katalog paneli (Faz 17 F7)
 */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { getCategories, getProducts, type ProductDto } from '@services/ipc/contract';
import { useAuthStore } from '@stores/useAuthStore';
import { LiquidGlass, Text, VStack, Icon, MoneyDisplay } from '@design-system';
import { cn } from '@lib/cn';

export interface CatalogPanelProps {
  onProductSelect: (product: ProductDto) => void;
}

export function CatalogPanel({ onProductSelect }: CatalogPanelProps): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const tenantId = user?.tenantId ?? '';
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const categoriesQuery = useQuery({ queryKey: ['pos-categories', tenantId], queryFn: () => getCategories({ tenantId }), enabled: Boolean(tenantId) });
  const productsQuery = useQuery({ queryKey: ['pos-products', tenantId], queryFn: () => getProducts({ tenantId }), enabled: Boolean(tenantId) });

  const categories = categoriesQuery.data ?? [];
  const products = productsQuery.data ?? [];

  const filtered = products.filter((product) => {
    const matchesCategory = !categoryId || product.categoryId === categoryId;
    const matchesQuery = query.trim() === '' || product.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <VStack gap="4" className="h-full">
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"><Icon icon={Search} /></span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ürün ara" aria-label="Ürün ara" className="h-12 w-full rounded-md border border-border bg-glass-regular pl-12 pr-4 text-body text-text-primary placeholder:text-text-quaternary focus:border-brand" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <CategoryChip active={categoryId === null} onClick={() => setCategoryId(null)}>Tümü</CategoryChip>
        {categories.map((category) => (<CategoryChip key={category.id} active={categoryId === category.id} onClick={() => setCategoryId(category.id)}>{category.name}</CategoryChip>))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {productsQuery.isError && (<Text variant="footnote" className="text-danger" role="alert">Ürünler alınamadı. Bağlantınızı kontrol edin.</Text>)}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((product) => (<ProductCard key={product.id} product={product} onSelect={onProductSelect} />))}
        </div>
      </div>
    </VStack>
  );
}

function CategoryChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }): JSX.Element {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cn('h-11 shrink-0 rounded-xs border px-4 text-footnote font-medium', 'transition-colors duration-150 ease-apple', active ? 'border-brand bg-brand/15 text-brand' : 'border-border bg-glass-thin text-text-secondary hover:text-text-primary')}>
      {children}
    </button>
  );
}

function ProductCard({ product, onSelect }: { product: ProductDto; onSelect: (product: ProductDto) => void }): JSX.Element {
  return (
    <LiquidGlass level="regular" radius="md" padding="p-3" className="cursor-pointer" role="button" tabIndex={0} ariaLabel={`${product.name} ekle`} onClick={() => onSelect(product)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(product); } }}>
      <VStack gap="2">
        <Text variant="subheadline">{product.name}</Text>
        <MoneyDisplay cents={product.price} variant="footnote" tone="muted" />
      </VStack>
    </LiquidGlass>
  );
}