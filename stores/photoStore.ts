'use client';

import { create } from 'zustand';
import { Photo, Album } from '@/types';
import { generateId } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface PhotoState {
  photos: Photo[];
  albums: Album[];
  slideshowInterval: number;
  currentSlideIndex: number;
  isSlideshow: boolean;
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  addPhoto: (photo: Omit<Photo, 'id' | 'uploadedAt'>) => void;
  removePhoto: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addAlbum: (name: string) => void;
  removeAlbum: (id: string) => void;
  assignToAlbum: (photoId: string, albumId: string | undefined) => void;
  setSlideshowInterval: (seconds: number) => void;
  setCurrentSlide: (index: number) => void;
  toggleSlideshow: () => void;
}

const PHOTO_RESOURCE: Parameters<typeof fetchResource>[0] = 'photos';
const ALBUM_RESOURCE: Parameters<typeof fetchResource>[0] = 'albums';

export const usePhotoStore = create<PhotoState>((set, get) => ({
  photos: [],
  albums: [],
  slideshowInterval: 5,
  currentSlideIndex: 0,
  isSlideshow: false,
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const [photos, albums] = await Promise.all([
        fetchResource<Photo[]>(PHOTO_RESOURCE),
        fetchResource<Album[]>(ALBUM_RESOURCE),
      ]);
      set({
        photos,
        albums,
        initialized: true,
        isLoading: false,
        error: undefined,
      });
    } catch (error) {
      console.error('Failed to load photos', error);
      set({ error: 'Failed to load photos', isLoading: false });
    }
  },

  addPhoto: (photo) => {
    const previous = get().photos;
    const updated = [
      ...previous,
      { ...photo, id: generateId(), uploadedAt: new Date().toISOString() },
    ];
    set({ photos: updated });

    persistResource(PHOTO_RESOURCE, updated).catch((error) => {
      console.error('Failed to add photo', error);
      set({ photos: previous, error: 'Failed to add photo' });
    });
  },

  removePhoto: (id) => {
    const previous = get().photos;
    const updated = previous.filter((photo) => photo.id !== id);
    set({ photos: updated });

    persistResource(PHOTO_RESOURCE, updated).catch((error) => {
      console.error('Failed to remove photo', error);
      set({ photos: previous, error: 'Failed to remove photo' });
    });
  },

  toggleFavorite: (id) => {
    const previous = get().photos;
    const updated = previous.map((photo) =>
      photo.id === id ? { ...photo, favorite: !photo.favorite } : photo
    );
    set({ photos: updated });

    persistResource(PHOTO_RESOURCE, updated).catch((error) => {
      console.error('Failed to update photo', error);
      set({ photos: previous, error: 'Failed to update photo' });
    });
  },

  addAlbum: (name) => {
    const previous = get().albums;
    const updated = [
      ...previous,
      { id: generateId(), name, createdAt: new Date().toISOString() },
    ];
    set({ albums: updated });

    persistResource(ALBUM_RESOURCE, updated).catch((error) => {
      console.error('Failed to add album', error);
      set({ albums: previous, error: 'Failed to add album' });
    });
  },

  removeAlbum: (id) => {
    if (id === 'favorites') {
      set({ error: 'Favorites album cannot be removed' });
      return;
    }

    const previousAlbums = get().albums;
    const previousPhotos = get().photos;
    const updatedAlbums = previousAlbums.filter((album) => album.id !== id);
    const updatedPhotos = previousPhotos.map((photo) =>
      photo.albumId === id ? { ...photo, albumId: undefined } : photo
    );
    set({ albums: updatedAlbums, photos: updatedPhotos });

    Promise.all([
      persistResource(ALBUM_RESOURCE, updatedAlbums),
      persistResource(PHOTO_RESOURCE, updatedPhotos),
    ]).catch((error) => {
      console.error('Failed to remove album', error);
      set({
        albums: previousAlbums,
        photos: previousPhotos,
        error: 'Failed to remove album',
      });
    });
  },

  assignToAlbum: (photoId, albumId) => {
    const previous = get().photos;
    const updated = previous.map((photo) =>
      photo.id === photoId ? { ...photo, albumId } : photo
    );
    set({ photos: updated });

    persistResource(PHOTO_RESOURCE, updated).catch((error) => {
      console.error('Failed to assign album', error);
      set({ photos: previous, error: 'Failed to assign album' });
    });
  },

  setSlideshowInterval: (seconds) => set({ slideshowInterval: seconds }),

  setCurrentSlide: (index) => set({ currentSlideIndex: index }),

  toggleSlideshow: () => set((state) => ({ isSlideshow: !state.isSlideshow })),
}));

