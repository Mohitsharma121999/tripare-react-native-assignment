export function formatLifeSpan(min: number, max: number): string {
  return `${min}–${max} years`;
}

export function formatWeightRange(min: number, max: number): string {
  return `${min}–${max} kg`;
}

export function formatHeightRange(min: number, max: number): string {
  return `${min}–${max} cm`;
}

export function formatLastSynced(lastSyncedAt: number | null): string {
  if (!lastSyncedAt) {
    return 'Never synced';
  }
  const diffMs = Date.now() - lastSyncedAt;
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) {
    return 'Last synced just now';
  }
  if (minutes < 60) {
    return `Last synced ${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 48) {
    return `Last synced ${hours} hour${hours === 1 ? '' : 's'} ago`;
  }
  const days = Math.floor(hours / 24);
  return `Last synced ${days} day${days === 1 ? '' : 's'} ago`;
}

export function normalizeSearchTerm(term: string): string {
  return term.trim().toLowerCase();
}