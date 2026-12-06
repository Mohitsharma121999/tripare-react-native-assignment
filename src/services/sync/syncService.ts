import NetInfo from '@react-native-community/netinfo';
import { fetchAllBreedsPaginated, fetchBreedById, fetchGroups } from '../api/breedApi';
import {
  createDefaultSyncMeta,
  loadBreeds,
  loadGroups,
  loadSyncMeta,
  saveBreeds,
  saveGroups,
  saveSyncMeta,
} from '../database/database';
import { prefetchBreedThumbs } from '../cache/imageCache';
import { useBreedStore } from '../../store/breedStore';
import { useGroupStore } from '../../store/groupStore';

let syncInFlight: Promise<void> | null = null;

export async function hydrateFromDisk(): Promise<void> {
  const [breedPayload, groupPayload, meta] = await Promise.all([
    loadBreeds(),
    loadGroups(),
    loadSyncMeta(),
  ]);

  if (groupPayload) {
    useGroupStore.getState().setGroups(groupPayload.groupsById, groupPayload.groupIds);
  }

  if (breedPayload) {
    useBreedStore.getState().setBreeds(breedPayload.breedsById, breedPayload.breedIds);
    useBreedStore.getState().setSyncMeta({
      lastSyncedAt: meta?.lastSyncedAt ?? null,
      error: null,
    });
    void prefetchBreedThumbs(
      breedPayload.breedIds.map(id => breedPayload.breedsById[id]).filter(Boolean),
    );
  }
}

export async function syncAll(options?: { force?: boolean }): Promise<void> {
  if (syncInFlight && !options?.force) {
    return syncInFlight;
  }

  syncInFlight = (async () => {
    const net = await NetInfo.fetch();
    const online = Boolean(net.isConnected && net.isInternetReachable !== false);
    useBreedStore.getState().setOffline(!online);

    if (!online) {
      useBreedStore.getState().setSyncMeta({
        error: 'Offline — showing cached breeds.',
      });
      return;
    }

    useBreedStore.getState().setSyncing(true);
    useBreedStore.getState().setSyncMeta({ error: null });

    try {
      const [breedResult, groups] = await Promise.all([
        fetchAllBreedsPaginated(),
        fetchGroups(),
      ]);

      await Promise.all([saveBreeds(breedResult.breeds), saveGroups(groups)]);
      const meta = await createDefaultSyncMeta(breedResult.breeds.length);
      await saveSyncMeta(meta);

      useBreedStore.getState().setBreeds(
        Object.fromEntries(breedResult.breeds.map(b => [b.id, b])),
        breedResult.breeds.map(b => b.id),
      );
      useGroupStore.getState().setGroups(
        Object.fromEntries(groups.map(g => [g.id, g])),
        groups.map(g => g.id),
      );
      useBreedStore.getState().setSyncMeta({
        lastSyncedAt: meta.lastSyncedAt,
        error: null,
      });

      void prefetchBreedThumbs(breedResult.breeds);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Sync failed. Using cached data.';
      useBreedStore.getState().setSyncMeta({ error: message });
      const cached = await loadBreeds();
      if (!cached && useBreedStore.getState().breedIds.length === 0) {
        throw error;
      }
    } finally {
      useBreedStore.getState().setSyncing(false);
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

export function setupBackgroundSync(): () => void {
  return NetInfo.addEventListener(state => {
    const online = Boolean(state.isConnected && state.isInternetReachable !== false);
    useBreedStore.getState().setOffline(!online);
    if (online) {
      void syncAll();
    }
  });
}

export async function refreshBreedDetail(breedId: string): Promise<void> {
  const net = await NetInfo.fetch();
  if (!net.isConnected) {
    return;
  }
  try {
    const breed = await fetchBreedById(breedId);
    useBreedStore.getState().upsertBreed(breed);
    const payload = await loadBreeds();
    if (payload) {
      payload.breedsById[breedId] = breed;
      await saveBreeds(
        payload.breedIds.map(id => payload.breedsById[id]).filter(Boolean),
      );
    }
  } catch {
    // Detail screen keeps cached breed
  }
}