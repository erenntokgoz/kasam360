/**
 * Skeleton.tsx — Yükleme iskeleti
 */

import { VStack } from './Stack';

export function PageSkeleton(): JSX.Element {
  return (
    <VStack gap="4" aria-label="Yükleniyor" role="status">
      <div className="h-8 w-48 rounded-xs bg-glass-thin" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-36 rounded-lg bg-glass-thin" />
        ))}
      </div>
    </VStack>
  );
}