import type { Breed, BreedFilters, CoatLengthFilter } from '../types/breed';
import { normalizeSearchTerm } from './formatters';
import { getSizeBand } from './sizeCalculator';

export function getCoatLengthFilter(breed: Breed): CoatLengthFilter {
  const length = breed.coat.length?.toLowerCase() ?? '';
  const type = breed.coat.type?.toLowerCase() ?? '';
  if (type.includes('wire') || length === 'wire') {
    return 'wire';
  }
  if (length === 'short') {
    return 'short';
  }
  if (length === 'long') {
    return 'long';
  }
  return 'medium';
}

export function breedMatchesSearch(breed: Breed, search: string): boolean {
  const q = normalizeSearchTerm(search);
  if (!q) {
    return true;
  }
  if (breed.name.toLowerCase().includes(q)) {
    return true;
  }
  return breed.other_names.some(name => name.toLowerCase().includes(q));
}

export function breedMatchesFilters(breed: Breed, filters: BreedFilters): boolean {
  if (!breedMatchesSearch(breed, filters.search)) {
    return false;
  }

  if (filters.groupIds.length > 0 && !filters.groupIds.includes(breed.groupId)) {
    return false;
  }

  if (filters.sizeBands.length > 0) {
    const band = getSizeBand(breed);
    if (!filters.sizeBands.includes(band)) {
      return false;
    }
  }

  if (filters.coatLengths.length > 0) {
    const coat = getCoatLengthFilter(breed);
    if (!filters.coatLengths.includes(coat)) {
      return false;
    }
  }

  if (filters.hypoallergenic !== null) {
    if (breed.hypoallergenic !== filters.hypoallergenic) {
      return false;
    }
  }

  for (const [key, minScore] of Object.entries(filters.traitThresholds)) {
    if (minScore === undefined) {
      continue;
    }
    const traitKey = key as keyof Breed['traits'];
    const value = breed.traits[traitKey];
    if (typeof value !== 'number' || value < minScore) {
      return false;
    }
  }

  return true;
}

export function filterBreeds(breeds: Breed[], filters: BreedFilters): Breed[] {
  return breeds.filter(b => breedMatchesFilters(b, filters));
}

export type GroupedBreeds = {
  groupId: string;
  groupName: string;
  breeds: Breed[];
};

export function groupBreedsByGroup(
  breeds: Breed[],
  groupNameById: Record<string, string>,
): GroupedBreeds[] {
  const map = new Map<string, Breed[]>();
  for (const breed of breeds) {
    const list = map.get(breed.groupId) ?? [];
    list.push(breed);
    map.set(breed.groupId, list);
  }

  return [...map.entries()]
    .map(([groupId, groupBreeds]) => ({
      groupId,
      groupName: groupNameById[groupId] ?? 'Unknown group',
      breeds: groupBreeds.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.groupName.localeCompare(b.groupName));
}

export type FlatListRow =
  | { type: 'header'; key: string; title: string; groupId: string }
  | { type: 'breed'; key: string; breed: Breed };

export function flattenGroupedSections(groups: GroupedBreeds[]): FlatListRow[] {
  const rows: FlatListRow[] = [];
  for (const section of groups) {
    rows.push({
      type: 'header',
      key: `header-${section.groupId}`,
      title: section.groupName,
      groupId: section.groupId,
    });
    for (const breed of section.breeds) {
      rows.push({
        type: 'breed',
        key: breed.id,
        breed,
      });
    }
  }
  return rows;
}

export function countActiveFilters(filters: BreedFilters): number {
  let count = 0;
  if (filters.groupIds.length) count += 1;
  if (filters.sizeBands.length) count += 1;
  if (filters.coatLengths.length) count += 1;
  if (filters.hypoallergenic !== null) count += 1;
  if (Object.keys(filters.traitThresholds).length) count += 1;
  return count;
}