'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DashboardSection =
  | 'events'
  | 'tasks'
  | 'weather'
  | 'meals'
  | 'grocery'
  | 'photos'
  | 'family';

const baseVisibility: Record<DashboardSection, boolean> = {
  events: true,
  tasks: true,
  weather: true,
  meals: true,
  grocery: true,
  photos: true,
  family: true,
};

const createDefaultVisibility = () => ({ ...baseVisibility });

export interface SectionState {
  visibility: Record<DashboardSection, boolean>;
  toggleSection: (section: DashboardSection) => void;
  setSectionVisibility: (section: DashboardSection, visible: boolean) => void;
  resetSections: () => void;
}

export const useSectionStore = create<SectionState>()(
  persist(
    (set) => ({
      visibility: createDefaultVisibility(),

      toggleSection: (section) =>
        set((state) => ({
          visibility: {
            ...state.visibility,
            [section]: !state.visibility[section],
          },
        })),

      setSectionVisibility: (section, visible) =>
        set((state) => ({
          visibility: {
            ...state.visibility,
            [section]: visible,
          },
        })),

      resetSections: () => set({ visibility: createDefaultVisibility() }),
    }),
    {
      name: 'dashboard-section-visibility',
      partialize: (state) => ({ visibility: state.visibility }),
    }
  )
);


