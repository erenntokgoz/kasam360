/**
 * Stack.tsx — Dikey/yatay yığın primitifleri
 */

import React from 'react';
import { cn } from '@lib/cn';

export type Gap = '1' | '2' | '3' | '4' | '5' | '6' | '8';

const GAP_CLASS: Record<Gap, string> = {
  '1': 'gap-1',
  '2': 'gap-2',
  '3': 'gap-3',
  '4': 'gap-4',
  '5': 'gap-5',
  '6': 'gap-6',
  '8': 'gap-8',
};

interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  gap?: Gap;
}

export const VStack = React.forwardRef<HTMLDivElement, StackProps>(function VStack(
  { children, gap = '4', className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn('flex flex-col', GAP_CLASS[gap], className)} {...rest}>
      {children}
    </div>
  );
});

export const HStack = React.forwardRef<HTMLDivElement, StackProps>(function HStack(
  { children, gap = '4', className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn('flex flex-row items-center', GAP_CLASS[gap], className)} {...rest}>
      {children}
    </div>
  );
});