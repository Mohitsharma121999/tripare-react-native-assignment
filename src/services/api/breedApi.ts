import { BREEDS_PAGE_SIZE } from '../../constants/appConstants';
import type {
  BreedDetailResponse,
  BreedResource,
  BreedsListResponse,
  GroupsListResponse,
} from '../../types/api';
import type { Breed, BreedGroup } from '../../types/breed';
import {
  assertJsonApiData,
  buildPaginatedPath,
  fetchWithRetry,
  parseJson,
} from './apiClient';

function mapBreed(resource: BreedResource): Breed {
  const groupId = resource.relationships?.group?.data?.id ?? '';
  return {
    id: resource.id,
    groupId,
    ...resource.attributes,
  };
}

function mapGroup(resource: GroupsListResponse['data'][number]): BreedGroup {
  return {
    id: resource.id,
    name: resource.attributes.name,
    description: resource.attributes.description,
  };
}

export async function fetchBreedsPage(pageNumber: number): Promise<BreedsListResponse> {
  const path = buildPaginatedPath('/breeds', pageNumber, BREEDS_PAGE_SIZE);
  const response = await fetchWithRetry(path);
  const body = await parseJson<unknown>(response);
  return assertJsonApiData<BreedsListResponse>(body, 'breeds list');
}

export async function fetchAllBreedsPaginated(): Promise<{
  breeds: Breed[];
  totalPages: number;
  totalRecords: number;
}> {
  const first = await fetchBreedsPage(1);
  const lastPage = first.meta.pagination.last;
  const pageNumbers = Array.from({ length: lastPage }, (_, i) => i + 1);
  const pages = await Promise.all(
    pageNumbers.map(async page => {
      if (page === 1) {
        return first;
      }
      return fetchBreedsPage(page);
    }),
  );

  const byId = new Map<string, Breed>();
  for (const page of pages) {
    for (const resource of page.data) {
      byId.set(resource.id, mapBreed(resource));
    }
  }

  return {
    breeds: [...byId.values()].sort((a, b) => a.name.localeCompare(b.name)),
    totalPages: lastPage,
    totalRecords: first.meta.pagination.records,
  };
}

export async function fetchBreedById(breedId: string): Promise<Breed> {
  const response = await fetchWithRetry(`/breeds/${breedId}`);
  const body = await parseJson<unknown>(response);
  const parsed = assertJsonApiData<BreedDetailResponse>(body, 'breed detail');
  return mapBreed(parsed.data);
}

export async function fetchGroups(): Promise<BreedGroup[]> {
  const response = await fetchWithRetry('/groups');
  const body = await parseJson<unknown>(response);
  const parsed = assertJsonApiData<GroupsListResponse>(body, 'groups list');
  return parsed.data.map(mapGroup).sort((a, b) => a.name.localeCompare(b.name));
}

export { mapBreed };