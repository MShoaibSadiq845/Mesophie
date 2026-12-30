import { DataLoadingState } from '@/components/ui/data-loading-state';

export default function DueSoonLoading() {
  return <DataLoadingState message="Checking upcoming deadlines..." />;
}
