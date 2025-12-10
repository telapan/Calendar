'use client';

import { create } from 'zustand';
import { CalendarEvent } from '@/types';
import { generateId } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface CalendarState {
  events: CalendarEvent[];
  selectedDate: string;
  view: 'month' | 'week' | 'day';
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  setSelectedDate: (date: string) => void;
  setView: (view: 'month' | 'week' | 'day') => void;
}

const RESOURCE: Parameters<typeof fetchResource>[0] = 'calendar-events';

async function loadEvents() {
  return fetchResource<CalendarEvent[]>(RESOURCE);
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: [],
  selectedDate: new Date().toISOString().split('T')[0],
  view: 'month',
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const events = await loadEvents();
      set({ events, initialized: true, isLoading: false, error: undefined });
    } catch (error) {
      console.error('Failed to load calendar events', error);
      set({ error: 'Failed to load calendar events', isLoading: false });
    }
  },

  refresh: async () => {
    set({ isLoading: true });
    try {
      const events = await loadEvents();
      set({ events, initialized: true, isLoading: false, error: undefined });
    } catch (error) {
      console.error('Failed to refresh calendar events', error);
      set({ error: 'Failed to refresh calendar events', isLoading: false });
    }
  },

  addEvent: (event) => {
    const previous = get().events;
    const newEvent = { ...event, id: generateId() };
    const updated = [...previous, newEvent];
    set({ events: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to save event', error);
      set({ events: previous, error: 'Failed to save event' });
    });
  },

  updateEvent: (id, updatedEvent) => {
    const previous = get().events;
    const updated = previous.map((event) =>
      event.id === id ? { ...event, ...updatedEvent } : event
    );
    set({ events: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to update event', error);
      set({ events: previous, error: 'Failed to update event' });
    });
  },

  deleteEvent: (id) => {
    const previous = get().events;
    const updated = previous.filter((event) => event.id !== id);
    set({ events: updated });

    persistResource(RESOURCE, updated).catch((error) => {
      console.error('Failed to delete event', error);
      set({ events: previous, error: 'Failed to delete event' });
    });
  },

  setSelectedDate: (date) => set({ selectedDate: date }),
  setView: (view) => set({ view }),
}));

