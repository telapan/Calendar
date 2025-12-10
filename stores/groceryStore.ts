'use client';

import { create } from 'zustand';
import { GroceryItem, GroceryCategory } from '@/types';
import { generateId } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface GroceryState {
  items: GroceryItem[];
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  addItem: (item: Omit<GroceryItem, 'id' | 'checked'>) => void;
  removeItem: (id: string) => void;
  toggleItem: (id: string) => void;
  updateItem: (id: string, item: Partial<GroceryItem>) => void;
  clearChecked: () => void;
  clearAll: () => void;
  addFromMeal: (ingredients: string[]) => void;
}

const RESOURCE: Parameters<typeof fetchResource>[0] = 'grocery-items';

// Simple category detection based on common items
function detectCategory(itemName: string): GroceryCategory {
  const name = itemName.toLowerCase();
  
  const categories: { keywords: string[]; category: GroceryCategory }[] = [
    { keywords: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'eggs'], category: 'dairy' },
    { keywords: ['chicken', 'beef', 'pork', 'fish', 'salmon', 'shrimp', 'meat', 'turkey', 'bacon', 'sausage'], category: 'meat' },
    { keywords: ['apple', 'banana', 'orange', 'lettuce', 'tomato', 'onion', 'carrot', 'broccoli', 'spinach', 'pepper', 'cucumber', 'potato', 'garlic', 'lemon', 'lime', 'avocado', 'celery', 'mushroom', 'greens'], category: 'produce' },
    { keywords: ['bread', 'bagel', 'muffin', 'croissant', 'roll', 'bun', 'tortilla'], category: 'bakery' },
    { keywords: ['frozen', 'ice cream', 'pizza'], category: 'frozen' },
    { keywords: ['pasta', 'rice', 'sauce', 'oil', 'flour', 'sugar', 'salt', 'spice', 'can', 'bean', 'cereal', 'soup', 'dressing'], category: 'pantry' },
    { keywords: ['water', 'juice', 'soda', 'coffee', 'tea', 'wine', 'beer'], category: 'beverages' },
    { keywords: ['chip', 'cookie', 'cracker', 'candy', 'snack', 'popcorn', 'nut'], category: 'snacks' },
    { keywords: ['soap', 'detergent', 'paper', 'tissue', 'cleaner', 'trash bag'], category: 'household' },
  ];
  
  for (const { keywords, category } of categories) {
    if (keywords.some((keyword) => name.includes(keyword))) {
      return category;
    }
  }
  
  return 'other';
}

export const useGroceryStore = create<GroceryState>((set, get) => ({
  items: [],
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const items = await fetchResource<GroceryItem[]>(RESOURCE);
      set({ items, initialized: true, isLoading: false, error: undefined });
    } catch (error) {
      console.error('Failed to load grocery items', error);
      set({ error: 'Failed to load grocery items', isLoading: false });
    }
  },

  addItem: (item) => {
    const previous = get().items;
    const updated = [...previous, { ...item, id: generateId(), checked: false }];
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to add grocery item', error);
      set({ items: previous, error: 'Failed to add grocery item' });
    });
  },

  removeItem: (id) => {
    const previous = get().items;
    const updated = previous.filter((item) => item.id !== id);
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to remove grocery item', error);
      set({ items: previous, error: 'Failed to remove grocery item' });
    });
  },

  toggleItem: (id) => {
    const previous = get().items;
    const updated = previous.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to toggle grocery item', error);
      set({ items: previous, error: 'Failed to toggle grocery item' });
    });
  },

  updateItem: (id, updatedItem) => {
    const previous = get().items;
    const updated = previous.map((item) =>
      item.id === id ? { ...item, ...updatedItem } : item
    );
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to update grocery item', error);
      set({ items: previous, error: 'Failed to update grocery item' });
    });
  },

  clearChecked: () => {
    const previous = get().items;
    const updated = previous.filter((item) => !item.checked);
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to clear checked items', error);
      set({ items: previous, error: 'Failed to clear checked items' });
    });
  },

  clearAll: () => {
    const previous = get().items;
    set({ items: [] });

    persistResource(RESOURCE, []).catch((error) => {
      console.error('Failed to clear grocery list', error);
      set({ items: previous, error: 'Failed to clear grocery list' });
    });
  },

  addFromMeal: (ingredients) => {
    if (ingredients.length === 0) return;

    const previous = get().items;
    const existingNames = new Set(previous.map((item) => item.name.toLowerCase()));
    const newItems = ingredients.reduce<GroceryItem[]>((acc, ingredient) => {
      const normalized = ingredient.toLowerCase();
      if (existingNames.has(normalized) || !ingredient.trim()) {
        return acc;
      }
      existingNames.add(normalized);
      acc.push({
        id: generateId(),
        name: ingredient,
        category: detectCategory(ingredient),
        checked: false,
      });
      return acc;
    }, []);

    if (newItems.length === 0) return;

    const updated = [...previous, ...newItems];
    set({ items: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to add meal ingredients', error);
      set({ items: previous, error: 'Failed to add meal ingredients' });
    });
  },
}));

