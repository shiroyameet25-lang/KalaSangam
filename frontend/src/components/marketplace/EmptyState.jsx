import { SearchX } from 'lucide-react';
import { EmptyState as SharedEmptyState } from '../common/EmptyState';

export function EmptyState({
  onClearFilters,
  title = 'No products found',
  description = 'Try changing your search or filters to discover more handmade crafts.',
}) {
  return (
    <SharedEmptyState
      icon={SearchX}
      title={title}
      description={description}
      actionLabel="Clear Filters"
      onAction={onClearFilters}
    />
  );
}
