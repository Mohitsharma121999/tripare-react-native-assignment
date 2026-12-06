import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../constants/appConstants';
import type { Breed, BreedGroup } from '../../types/breed';

export type PersistedSyncMeta = {
  lastSyncedAt: number | null;
  breedCount: number;
  version: number;
};

const SYNC_META_VERSION = 1;

type BreedStorePayload = {
  breedsById: Record<string, Breed>;
  breedIds: string[];
};

type GroupStorePayload = {
  groupsById: Record<string, BreedGroup>;
  groupIds: string[];
};

function breedsToPayload(breeds: Breed[]): BreedStorePayload {
  const breedsById: Record<string, Breed> = {};
  const breedIds: string[] = [];
  for (const breed of breeds) {
    breedsById[breed.id] = breed;
    breedIds.push(breed.id);
  }
  return { breedsById, breedIds };
}

function groupsToPayload(groups: BreedGroup[]): GroupStorePayload {
  const groupsById: Record<string, BreedGroup> = {};
  const groupIds: string[] = [];
  for (const group of groups) {
    groupsById[group.id] = group;
    groupIds.push(group.id);
  }
  return { groupsById, groupIds };
}

/**
 * Logical schema (implemented on AsyncStorage as JSON blobs; maps 1:1 to SQLite tables in docs):
 * - breeds(id TEXT PK, json TEXT NOT NULL)
 * - groups(id TEXT PK, json TEXT NOT NULL)
 * - sync_meta(key TEXT PK, value TEXT NOT NULL)
 */
export async function saveBreeds(breeds: Breed[]): Promise<void> {
  const payload = breedsToPayload(breeds);
  await AsyncStorage.setItem(STORAGE_KEYS.breeds, JSON.stringify(payload));
}

export async function loadBreeds(): Promise<BreedStorePayload | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.breeds);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as BreedStorePayload;
  } catch {
    return null;
  }
}

export async function saveGroups(groups: BreedGroup[]): Promise<void> {
  const payload = groupsToPayload(groups);
  await AsyncStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(payload));
}

export async function loadGroups(): Promise<GroupStorePayload | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.groups);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as GroupStorePayload;
  } catch {
    return null;
  }
}

export async function saveSyncMeta(meta: PersistedSyncMeta): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.syncMeta, JSON.stringify(meta));
}

export async function loadSyncMeta(): Promise<PersistedSyncMeta | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.syncMeta);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as PersistedSyncMeta;
    if (parsed.version !== SYNC_META_VERSION) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function createDefaultSyncMeta(breedCount: number): Promise<PersistedSyncMeta> {
  return {
    lastSyncedAt: Date.now(),
    breedCount,
    version: SYNC_META_VERSION,
  };
}