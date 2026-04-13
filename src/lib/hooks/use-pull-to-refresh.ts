import { useCallback, useState } from 'react';

/**
 * Tracks whether the user physically initiated a pull-to-refresh gesture.
 *
 * Only passes `refreshing={true}` to RefreshControl while the user's own
 * refetch is in flight.  Background refetches triggered by query invalidation
 * on other screens (which set `isRefetching = true`) are intentionally ignored,
 * preventing the refresh spinner from appearing uninvited when navigating back.
 *
 * Usage:
 *   const { isRefreshing, onRefresh } = usePullToRefresh(refetch);
 *   <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
 *
 * Multiple refetch functions can be passed:
 *   const { isRefreshing, onRefresh } = usePullToRefresh(refetch, refetchOverview);
 */
export function usePullToRefresh(...refetchers: Array<() => unknown>) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all(refetchers.map((fn) => fn()));
    } finally {
      setIsRefreshing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refetchers);

  return { isRefreshing, onRefresh };
}
