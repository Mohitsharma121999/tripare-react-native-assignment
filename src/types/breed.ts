import type { BreedAttributes, BreedImageAttributes } from './api';

export type SizeBand = 'small' | 'medium' | 'large' | 'giant';
export type CoatLengthFilter = 'short' | 'medium' | 'long' | 'wire';

export type TraitFilterKey =
  | 'good_with_children'
  | 'good_with_dogs'
  | 'good_with_strangers';

export type Breed = BreedAttributes & {
  id: string;
  groupId: string;
};

export type BreedGroup = {
  id: string;
  name: string;
  description: string;
};

export type BreedFilters = {
  search: string;
  groupIds: string[];
  sizeBands: SizeBand[];
  coatLengths: CoatLengthFilter[];
  hypoallergenic: boolean | null;
  traitThresholds: Partial<Record<TraitFilterKey, number>>;
};

export const DEFAULT_FILTERS: BreedFilters = {
  search: '',
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: null,
  traitThresholds: {},
};

export type SyncStatus = {
  lastSyncedAt: number | null;
  isSyncing: boolean;
  error: string | null;
  isOffline: boolean;
};

export type { BreedImageAttributes };