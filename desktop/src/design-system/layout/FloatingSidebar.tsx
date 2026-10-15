/**
 * FloatingSidebar.tsx — Yüzen gezinme çubuğu (AGENTS.md §4.10)
 */

import { Link } from '@tanstack/react-router';
import {
  LayoutGrid, ChefHat, Wallet, BookOpen, Store, Settings, type LucideIcon,
} from 'lucide-react';
import { cn } from '@lib/cn';

export type SidebarView =
  | 'FLOOR' | 'POS' | 'KDS' | 'CASHIER' | 'END_OF_DAY'
  | 'OWNER_DASHBOARD' | 'MANAGEMENT' | 'PLATFORM';

interface NavItem {
  view: SidebarView;
  label: string;
  to: string;
  icon: LucideIcon;
}

const ALL_ITEMS: readonly NavItem[] = [
  { view: 'FLOOR', label: 'Masalar', to: '/floor', icon: LayoutGrid },
  { view: 'KDS', label: 'Mutfak', to: '/kds', icon: ChefHat },
  { view: 'CASHIER', label: 'Kasa', to: '/cashier', icon: Wallet },
  { view: 'END_OF_DAY', label: 'Defter', to: '/end-of-day', icon: BookOpen },
  { view: 'OWNER_DASHBOARD', label: 'İşletme', to: '/owner', icon: Store },
  { view: 'MANAGEMENT', label: 'Yönetim', to: '/management', icon: Settings },
];

export interface FloatingSidebarProps {
  visibleViews: readonly SidebarView[];
}

export function FloatingSidebar({ visibleViews }: FloatingSidebarProps): JSX.Element {
  const items = ALL_ITEMS.filter((item) => visibleViews.includes(item.view));

  return (
    <nav aria-label="Ana gezinme" className={cn('glass-physical glass-bg-heavy rounded-xl', 'flex flex-col items-center gap-1 p-3', 'h-fit sticky top-4')}>
      {items.map((item) => (
        <Link key={item.view} to={item.to} title={item.label} className={cn('flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-md', 'transition-colors duration-150 ease-apple', 'text-text-tertiary hover:text-text-primary hover:bg-glass-thin', '[&.active]:bg-brand/15 [&.active]:text-brand')}>
          <item.icon size={20} strokeWidth={1.5} />
          <span className="text-[10px] leading-none">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}