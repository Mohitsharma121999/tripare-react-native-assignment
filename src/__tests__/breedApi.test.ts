import { fetchAllBreedsPaginated, fetchGroups } from '../services/api/breedApi';

describe('breedApi', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('merges paginated breed pages', async () => {
    const page1 = {
      data: [
        {
          id: 'a',
          type: 'breed' as const,
          attributes: {
            name: 'Alpha',
            description: '',
            hypoallergenic: false,
            life: { min: 1, max: 2 },
            male_weight: { min: 1, max: 2 },
            female_weight: { min: 1, max: 2 },
            male_height: { min: 1, max: 2 },
            female_height: { min: 1, max: 2 },
            origin: { country: '', region: '', era: '' },
            coat: { type: '', length: 'short', colors: [] },
            traits: {
              energy: 1,
              trainability: 1,
              barking: 1,
              grooming: 1,
              shedding: 1,
              drooling: 1,
              good_with_children: 1,
              good_with_dogs: 1,
              good_with_strangers: 1,
              apartment_friendly: 1,
              exercise_minutes: 30,
              temperament: [],
            },
            other_names: [],
            recognized_by: [],
            sources: [],
            images: [],
          },
          relationships: { group: { data: { id: 'g1', type: 'group' } } },
        },
      ],
      meta: { pagination: { current: 1, next: 2, last: 2, records: 2 } },
    };

    const page2 = {
      ...page1,
      data: [
        {
          ...page1.data[0],
          id: 'b',
          attributes: { ...page1.data[0].attributes, name: 'Beta' },
        },
      ],
      meta: { pagination: { current: 2, next: null, last: 2, records: 2 } },
    };

    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify(page1),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify(page2),
      });

    globalThis.fetch = mockFetch as typeof fetch;

    const result = await fetchAllBreedsPaginated();
    expect(result.breeds).toHaveLength(2);
    expect(result.totalPages).toBe(2);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('maps groups', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          data: [
            {
              id: 'g1',
              type: 'group',
              attributes: { name: 'Toy Group', description: 'Small companions' },
            },
          ],
        }),
    }) as typeof fetch;

    const groups = await fetchGroups();
    expect(groups[0]?.name).toBe('Toy Group');
  });
});