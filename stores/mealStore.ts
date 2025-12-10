'use client';

import { create } from 'zustand';
import { Meal } from '@/types';
import { generateId } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface MealState {
  meals: Meal[];
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  addMeal: (meal: Omit<Meal, 'id'>) => void;
  updateMeal: (id: string, meal: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  getMealsForDate: (date: string) => Meal[];
  getMealsForWeek: (startDate: string) => Meal[];
}

const RESOURCE: Parameters<typeof fetchResource>[0] = 'meals';

export const useMealStore = create<MealState>((set, get) => ({
  meals: [],
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const meals = await fetchResource<Meal[]>(RESOURCE);
      set({ meals, initialized: true, isLoading: false, error: undefined });
    } catch (error) {
      console.error('Failed to load meals', error);
      set({ error: 'Failed to load meals', isLoading: false });
    }
  },

  addMeal: (meal) => {
    const previous = get().meals;
    const updated = [...previous, { ...meal, id: generateId() }];
    set({ meals: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to add meal', error);
      set({ meals: previous, error: 'Failed to add meal' });
    });
  },

  updateMeal: (id, updatedMeal) => {
    const previous = get().meals;
    const updated = previous.map((meal) =>
      meal.id === id ? { ...meal, ...updatedMeal } : meal
    );
    set({ meals: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to update meal', error);
      set({ meals: previous, error: 'Failed to update meal' });
    });
  },

  deleteMeal: (id) => {
    const previous = get().meals;
    const updated = previous.filter((meal) => meal.id !== id);
    set({ meals: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to delete meal', error);
      set({ meals: previous, error: 'Failed to delete meal' });
    });
  },

  getMealsForDate: (date) => {
    return get().meals.filter((meal) => meal.date === date);
  },

  getMealsForWeek: (startDate) => {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    return get().meals.filter((meal) => {
      const mealDate = new Date(meal.date);
      return mealDate >= start && mealDate < end;
    });
  },
}));

