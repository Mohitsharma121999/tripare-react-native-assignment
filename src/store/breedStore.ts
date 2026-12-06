import { create } from 'zustand';
import type { Breed, BreedFilters } from '../types/breed';
import { DEFAULT_FILTERS as defaultFilters } from '../types/breed';

type BreedState = {
  breedsById: Record<string, Breed>;
  breedIds: string[];
  filters: BreedFilters;
  lastSyncedAt: number | null;
  isSyncing: boolean;
  syncError: string | null;
  isOffline: boolean;
  setBreeds: (byId: Record<string, Breed>, ids: string[]) => void;
  upsertBreed: (breed: Breed) => void;
  setFilters: (patch: Partial<BreedFilters>) => void;
  replaceFilters: (filters: BreedFilters) => void;
  resetFilters: () => void;
  setSyncing: (isSyncing: boolean) => void;
  setOffline: (isOffline: boolean) => void;
  setSyncMeta: (meta: {
    lastSyncedAt?: number | null;
    error?: string | null;
  }) => void;
};

export const useBreedStore = create<BreedState>(set => ({
  breedsById: {},
  breedIds: [],
  filters: defaultFilters,
  lastSyncedAt: null,
  isSyncing: false,
  syncError: null,
  isOffline: false,
  setBreeds: (byId, ids) => set({ breedsById: byId, breedIds: ids }),
  upsertBreed: breed =>
    set(state => ({
      breedsById: { ...state.breedsById, [breed.id]: breed },
      breedIds: state.breedIds.includes(breed.id)
        ? state.breedIds
        : [...state.breedIds, breed.id],
    })),
  setFilters: patch =>
    set(state => ({
      filters: { ...state.filters, ...patch },
    })),
  replaceFilters: filters => set({ filters }),
  resetFilters: () => set({ filters: defaultFilters }),
  setSyncing: isSyncing => set({ isSyncing }),
  setOffline: isOffline => set({ isOffline }),
  setSyncMeta: meta =>
    set(state => ({
      lastSyncedAt:
        meta.lastSyncedAt !== undefined ? meta.lastSyncedAt : state.lastSyncedAt,
      syncError: meta.error !== undefined ? meta.error : state.syncError,
    })),
}));
