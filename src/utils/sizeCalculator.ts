import type { Breed, SizeBand } from '../types/breed';

/** Weight ranges are in kg (API). Buckets tuned for explorer filters. */
export function getSizeBand(breed: Breed): SizeBand {
  const maxWeightKg = Math.max(
    breed.male_weight.max,
    breed.female_weight.max,
    breed.male_weight.min,
    breed.female_weight.min,
  );

  if (maxWeightKg < 10) {
    return 'small';
  }
  if (maxWeightKg < 25) {
    return 'medium';
  }
  if (maxWeightKg < 45) {
    return 'large';
  }
  return 'giant';
}

export const SIZE_BAND_LABELS: Record<SizeBand, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
};