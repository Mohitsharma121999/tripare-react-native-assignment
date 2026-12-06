import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useBreedStore } from '../store/breedStore';
import { useGroupStore } from '../store/groupStore';
import {
  filterBreeds,
  flattenGroupedSections,
  groupBreedsByGroup,
} from '../utils/filters';
import { syncAll } from '../services/sync/syncService';

export const BREEDS_QUERY_KEY = ['breeds', 'sync'] as const;

export function useBreedsSync() {
  const breedIds = useBreedStore(s => s.breedIds);
  const breedsById = useBreedStore(s => s.breedsById);
  const isSyncing = useBreedStore(s => s.isSyncing);
  const syncError = useBreedStore(s => s.syncError);
  const lastSyncedAt = useBreedStore(s => s.lastSyncedAt);
  const isOffline = useBreedStore(s => s.isOffline);

  const query = useQuery({
    queryKey: BREEDS_QUERY_KEY,
    queryFn: () => syncAll({ force: true }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const breeds = useMemo(
    () => breedIds.map(id => breedsById[id]).filter(Boolean),
    [breedIds, breedsById],
  );

  return {
    breeds,
    isSyncing: isSyncing || query.isFetching,
    syncError: syncError ?? (query.error instanceof Error ? query.error.message : null),
    lastSyncedAt,
    isOffline,
    refetch: () => syncAll({ force: true }),
    isInitialLoading: breeds.length === 0 && (isSyncing || query.isFetching),
  };
}

export function useFilteredBreedList() {
  const filters = useBreedStore(s => s.filters);
  const groupsById = useGroupStore(s => s.groupsById);
  const { breeds } = useBreedsSync();

  return useMemo(() => {
    const filtered = filterBreeds(breeds, filters);
    const groupNameById = Object.fromEntries(
      Object.values(groupsById).map(g => [g.id, g.name]),
    );
    const grouped = groupBreedsByGroup(filtered, groupNameById);
    const rows = flattenGroupedSections(grouped);
    return { filtered, grouped, rows };
  }, [breeds, filters, groupsById]);
}

export function useBreedById(breedId: string) {
  return useBreedStore(s => s.breedsById[breedId]);
}