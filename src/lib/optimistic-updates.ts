import { queryClient } from '@/api/common/api-provider';

/**
 * Generic optimistic update helper.
 * Handles cancel, snapshot, optimistic update, and rollback.
 */
export async function applyOptimisticUpdate<TData, TVariables>(
  queryKey: unknown[],
  variables: TVariables,
  updater: (data: TData) => TData
) {
  // Cancel any outgoing refetches (so they don’t overwrite our optimistic update)
  await queryClient.cancelQueries({
    queryKey,
  });

  // Snapshot the previous value
  const previousEntries = queryClient.getQueryData(queryKey);

  // Optimistically update the cache
  queryClient.setQueryData(queryKey, (oldData: TData) => {
    if (!oldData) return oldData;

    // Deep copy to avoid mutating cache directly
    const newData = structuredClone(oldData) as TData;

    return updater(newData);
  });

  // Return a rollback function/context
  return { previousEntries };
}

/**
 * Rollback helper to restore previous cache state.
 */
export function rollbackOptimisticUpdate<TData>(
  queryKey: unknown[],
  previousData: TData | undefined
) {
  if (previousData) {
    queryClient.setQueryData(queryKey, previousData);
  }
}
