import type { Breed } from '../types/breed';
import { DEFAULT_FILTERS } from '../types/breed';
import {
  breedMatchesFilters,
  filterBreeds,
  flattenGroupedSections,
  getCoatLengthFilter,
  groupBreedsByGroup,
} from '../utils/filters';
import { getSizeBand } from '../utils/sizeCalculator';

function makeBreed(overrides: Partial<Breed> = {}): Breed {
  return {
    id: 'b1',
    groupId: 'g1',
    name: 'Test Breed',
    description: 'Desc',
    hypoallergenic: false,
    life: { min: 10, max: 12 },
    male_weight: { min: 20, max: 30 },
    female_weight: { min: 18, max: 28 },
    male_height: { min: 50, max: 60 },
    female_height: { min: 48, max: 58 },
    origin: { country: 'X', region: 'Y', era: 'modern' },
    coat: { type: 'double', length: 'short', colors: ['black'] },
    traits: {
      energy: 3,
      trainability: 4,
      barking: 2,
      grooming: 3,
      shedding: 3,
      drooling: 1,
      good_with_children: 4,
      good_with_dogs: 3,
      good_with_strangers: 2,
      apartment_friendly: 3,
      exercise_minutes: 45,
      temperament: ['loyal'],
    },
    other_names: ['Alias'],
    recognized_by: ['AKC'],
    sources: [],
    images: [],
    ...overrides,
  };
}

describe('filters', () => {
  it('matches other_names in search', () => {
    const breed = makeBreed();
    expect(breedMatchesFilters(breed, { ...DEFAULT_FILTERS, search: 'alias' })).toBe(true);
  });

  it('filters by size band', () => {
    const small = makeBreed({
      id: 's',
      male_weight: { min: 3, max: 6 },
      female_weight: { min: 3, max: 6 },
    });
    const giant = makeBreed({
      id: 'g',
      male_weight: { min: 50, max: 80 },
      female_weight: { min: 45, max: 70 },
    });
    expect(getSizeBand(small)).toBe('small');
    expect(getSizeBand(giant)).toBe('giant');
    const filtered = filterBreeds([small, giant], {
      ...DEFAULT_FILTERS,
      sizeBands: ['small'],
    });
    expect(filtered.map(b => b.id)).toEqual(['s']);
  });

  it('detects wire coat', () => {
    const wire = makeBreed({ coat: { type: 'wire', length: 'medium', colors: [] } });
    expect(getCoatLengthFilter(wire)).toBe('wire');
  });

  it('groups and flattens sections', () => {
    const breeds = [
      makeBreed({ id: '1', groupId: 'g1', name: 'B' }),
      makeBreed({ id: '2', groupId: 'g1', name: 'A' }),
    ];
    const grouped = groupBreedsByGroup(breeds, { g1: 'Herding Group' });
    const rows = flattenGroupedSections(grouped);
    expect(rows[0]?.type).toBe('header');
    expect(rows.filter(r => r.type === 'breed')).toHaveLength(2);
  });
});