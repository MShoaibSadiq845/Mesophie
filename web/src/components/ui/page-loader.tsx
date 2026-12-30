'use client';

import { DataLoadingState } from '@/components/ui/data-loading-state';

export function PageLoader({
  label = 'Loading Mesophia...',
  subtitle = 'Preparing your writing studio, please wait...',
}: {
  label?: string;
  subtitle?: string;
}) {
  return <DataLoadingState fullScreen message={label} subtitle={subtitle} rows={7} />;
}
