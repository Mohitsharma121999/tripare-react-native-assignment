export type JsonApiResource<TType extends string, TAttrs> = {
  id: string;
  type: TType;
  attributes: TAttrs;
  relationships?: Record<
    string,
    { data: { id: string; type: string } | null }
  >;
};

export type PaginationMeta = {
  pagination: {
    current: number;
    next: number | null;
    last: number;
    records: number;
  };
};

export type BreedAttributes = {
  name: string;
  description: string;
  hypoallergenic: boolean;
  life: { min: number; max: number };
  male_weight: { min: number; max: number };
  female_weight: { min: number; max: number };
  male_height: { min: number; max: number };
  female_height: { min: number; max: number };
  origin: {
    country: string;
    region: string;
    era: string;
  };
  coat: {
    type: string;
    length: string;
    colors: string[];
  };
  traits: {
    energy: number;
    trainability: number;
    barking: number;
    grooming: number;
    shedding: number;
    drooling: number;
    good_with_children: number;
    good_with_dogs: number;
    good_with_strangers: number;
    apartment_friendly: number;
    exercise_minutes: number;
    temperament: string[];
  };
  other_names: string[];
  recognized_by: string[];
  sources: Array<{ url: string; title: string }>;
  images: BreedImageAttributes[];
};

export type BreedImageAttributes = {
  id: string;
  url: string;
  thumb: string;
  medium: string;
  large: string;
  attribution: {
    author: string;
    license: string;
    license_url: string;
    source: string;
    source_url: string;
  };
};

export type GroupAttributes = {
  name: string;
  description: string;
};

export type BreedResource = JsonApiResource<'breed', BreedAttributes>;
export type GroupResource = JsonApiResource<'group', GroupAttributes>;

export type BreedsListResponse = {
  data: BreedResource[];
  meta: PaginationMeta;
  links?: Record<string, string>;
};

export type BreedDetailResponse = {
  data: BreedResource;
};

export type GroupsListResponse = {
  data: GroupResource[];
};