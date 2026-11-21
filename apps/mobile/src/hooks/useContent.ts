import { useQuery } from '@tanstack/react-query';

import { fetchPublishedOpeningSpotlights } from '@/src/lib/content';

export function usePublishedOpeningSpotlights() {
  return useQuery({ queryKey: ['content', 'openingSpotlights'], queryFn: fetchPublishedOpeningSpotlights, staleTime: 60_000 });
}
