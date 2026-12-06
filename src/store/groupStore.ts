import { create } from 'zustand';
import type { BreedGroup } from '../types/breed';

type GroupState = {
  groupsById: Record<string, BreedGroup>;
  groupIds: string[];
  setGroups: (byId: Record<string, BreedGroup>, ids: string[]) => void;
};

export const useGroupStore = create<GroupState>(set => ({
  groupsById: {},
  groupIds: [],
  setGroups: (byId, ids) => set({ groupsById: byId, groupIds: ids }),
}));