import { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IMAGE_CACHE_MAX_THUMBS, STORAGE_KEYS } from '../../constants/appConstants';
import type { Breed } from '../../types/breed';

type CacheIndex = {
  urls: string[];
};

async function readIndex(): Promise<CacheIndex> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.imageCacheIndex);
  if (!raw) {
    return { urls: [] };
  }
  try {
    return JSON.parse(raw) as CacheIndex;
  } catch {
    return { urls: [] };
  }
}

async function writeIndex(index: CacheIndex): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.imageCacheIndex, JSON.stringify(index));
}

export function getListThumbnailUrl(breed: Breed): string | undefined {
  const first = breed.images[0];
  if (!first) {
    return undefined;
  }
  return first.thumb || first.medium || first.url;
}

export function getGalleryMediumUrl(image: Breed['images'][number]): string {
  return image.medium || image.large || image.url;
}

/**
 * Prefetch thumb variants for list scrolling; evict oldest URLs when over limit.
 */
export async function prefetchBreedThumbs(breeds: Breed[]): Promise<void> {
  const index = await readIndex();
  const urlSet = new Set(index.urls);

  for (const breed of breeds) {
    const url = getListThumbnailUrl(breed);
    if (!url || urlSet.has(url)) {
      continue;
    }
    try {
      await Image.prefetch(url);
      index.urls.push(url);
      urlSet.add(url);
    } catch {
      // Non-fatal: list still renders with remote URL
    }
    if (index.urls.length > IMAGE_CACHE_MAX_THUMBS) {
      index.urls = index.urls.slice(-IMAGE_CACHE_MAX_THUMBS);
    }
  }

  await writeIndex(index);
}

export async function upgradeToMedium(url: string): Promise<void> {
  try {
    await Image.prefetch(url);
  } catch {
    // Gallery falls back to network
  }
}