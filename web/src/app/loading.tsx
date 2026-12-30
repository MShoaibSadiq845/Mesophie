import { DataLoadingState } from '@/components/ui/data-loading-state';

export default function Loading() {
  return <DataLoadingState fullScreen message="Loading Mesophia..." rows={7} />;
}
