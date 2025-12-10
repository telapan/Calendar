'use client';

import { create } from 'zustand';
import { FamilyMember } from '@/types';
import { generateId, memberColors, avatarEmojis } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface FamilyState {
  members: FamilyMember[];
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  addMember: (member: Omit<FamilyMember, 'id'>) => void;
  updateMember: (id: string, member: Partial<FamilyMember>) => void;
  removeMember: (id: string) => void;
}

const RESOURCE: Parameters<typeof fetchResource>[0] = 'family-members';

export const useFamilyStore = create<FamilyState>((set, get) => ({
  members: [],
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const members = await fetchResource<FamilyMember[]>(RESOURCE);
      set({ members, initialized: true, isLoading: false, error: undefined });
    } catch (error) {
      console.error('Failed to load family members', error);
      set({ error: 'Failed to load family members', isLoading: false });
    }
  },

  addMember: (member) => {
    const previous = get().members;
    const updated = [...previous, { ...member, id: generateId() }];
    set({ members: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to add family member', error);
      set({ members: previous, error: 'Failed to add family member' });
    });
  },

  updateMember: (id, updatedMember) => {
    const previous = get().members;
    const updated = previous.map((member) =>
      member.id === id ? { ...member, ...updatedMember } : member
    );
    set({ members: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to update family member', error);
      set({ members: previous, error: 'Failed to update family member' });
    });
  },

  removeMember: (id) => {
    const previous = get().members;
    const updated = previous.filter((member) => member.id !== id);
    set({ members: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to remove family member', error);
      set({ members: previous, error: 'Failed to remove family member' });
    });
  },
}));

export { memberColors, avatarEmojis };

