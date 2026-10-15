/**
 * FloatingTopBar.tsx — Yüzen üst çubuk (AGENTS.md §4.10)
 */

import { Moon, Sun, Lock } from 'lucide-react';
import { useTheme } from 'next-themes';
import { HStack, Text, AppleButton } from '@design-system';

export interface FloatingTopBarProps {
  userName?: string;
  userRole?: string;
  onLock?: () => void;
}

export function FloatingTopBar({ userName, userRole, onLock }: FloatingTopBarProps): JSX.Element {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="glass-physical glass-bg-heavy rounded-xl flex items-center justify-between px-5 py-3">
      <HStack gap="3">
        <Text variant="headline">{userName ?? 'KASAM360'}</Text>
        {userRole && (
          <Text variant="caption1" tone="tertiary">{userRole}</Text>
        )}
      </HStack>
      <HStack gap="2">
        <AppleButton variant="ghost" size="sm" onClick={() => setTheme(isDark ? 'light' : 'dark')} icon={isDark ? Sun : Moon} aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'} />
        {onLock && (
          <AppleButton variant="ghost" size="sm" onClick={onLock} icon={Lock} aria-label="Kilitle">Kilitle</AppleButton>
        )}
      </HStack>
    </header>
  );
}