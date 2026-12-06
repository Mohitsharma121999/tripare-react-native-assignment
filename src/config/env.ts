/**
 * Runtime config. Defaults match .env.example; override via Metro/babel if you wire dotenv.
 */
export const ENV = {
  DOG_API_BASE_URL: 'https://dogapi.dog/api/v2',
  DOG_API_PAGE_SIZE: 48,
  IMAGE_CACHE_MAX_THUMBS: 120,
} as const;