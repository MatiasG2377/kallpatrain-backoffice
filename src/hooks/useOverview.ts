import { useQuery } from '@tanstack/react-query';
import { overviewService } from '@/services';

export const OVERVIEW_QUERY_KEY = ['admin', 'overview'] as const;

export function useOverview() {
  return useQuery({
    queryKey: OVERVIEW_QUERY_KEY,
    queryFn: () => overviewService.getOverview(),
  });
}
