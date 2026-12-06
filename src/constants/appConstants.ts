import { ENV } from '../config/env';

export const API_BASE_URL = ENV.DOG_API_BASE_URL;
export const BREEDS_PAGE_SIZE = ENV.DOG_API_PAGE_SIZE;
export const IMAGE_CACHE_MAX_THUMBS = ENV.IMAGE_CACHE_MAX_THUMBS;

export const STORAGE_KEYS = {
  breeds: '@tripare/breeds_v1',
  groups: '@tripare/groups_v1',
  syncMeta: '@tripare/sync_meta_v1',
  imageCacheIndex: '@tripare/image_cache_index_v1',
} as const;

export const TRAIT_LABELS: Record<string, string> = {
  energy: 'Energy',
  barking: 'Barking',
  drooling: 'Drooling',
  grooming: 'Grooming',
  shedding: 'Shedding',
  trainability: 'Trainability',
  good_with_dogs: 'Good with dogs',
  exercise_minutes: 'Exercise (min/day)',
  apartment_friendly: 'Apartment friendly',
  good_with_children: 'Good with children',
  good_with_strangers: 'Good with strangers',
};