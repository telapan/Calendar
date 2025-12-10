'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Image as ImageIcon,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Heart,
  Trash2,
  Plus,
  X,
  Upload,
  FolderPlus,
  Maximize2,
  Grid,
  Clock,
} from 'lucide-react';
import { Card, Button, Modal, Input, Badge } from '@/components/ui';
import { usePhotoStore } from '@/stores/photoStore';
import { cn } from '@/lib/utils';

export default function PhotosPage() {
  const {
    photos,
    albums,
    slideshowInterval,
    currentSlideIndex,
    isSlideshow,
    addPhoto,
    removePhoto,
    toggleFavorite,
    addAlbum,
    setSlideshowInterval,
    setCurrentSlide,
    toggleSlideshow,
    initialize,
  } = usePhotoStore();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'slideshow'>('grid');
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newAlbumName, setNewAlbumName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter photos by selected album
  const displayedPhotos = selectedAlbum
    ? selectedAlbum === 'favorites'
      ? photos.filter((p) => p.favorite)
      : photos.filter((p) => p.albumId === selectedAlbum)
    : photos;

  // Slideshow logic
  useEffect(() => {
    if (!isSlideshow || displayedPhotos.length === 0) return;

    const timer = setInterval(() => {
      setCurrentSlide((currentSlideIndex + 1) % displayedPhotos.length);
    }, slideshowInterval * 1000);

    return () => clearInterval(timer);
  }, [isSlideshow, currentSlideIndex, slideshowInterval, displayedPhotos.length]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (viewMode === 'slideshow' || lightboxPhoto) {
        if (e.key === 'ArrowLeft') {
          setCurrentSlide((currentSlideIndex - 1 + displayedPhotos.length) % displayedPhotos.length);
        } else if (e.key === 'ArrowRight') {
          setCurrentSlide((currentSlideIndex + 1) % displayedPhotos.length);
        } else if (e.key === 'Escape') {
          if (lightboxPhoto) {
            setLightboxPhoto(null);
          } else {
            setViewMode('grid');
            toggleSlideshow();
          }
        } else if (e.key === ' ') {
          e.preventDefault();
          toggleSlideshow();
        }
      }
    },
    [viewMode, lightboxPhoto, currentSlideIndex, displayedPhotos.length]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    addPhoto({
      url: newPhotoUrl,
      title: newPhotoTitle || undefined,
      favorite: false,
    });
    setNewPhotoUrl('');
    setNewPhotoTitle('');
    setShowUploadModal(false);
  };

  const handleFilesUpload = useCallback(
    async (files?: FileList | null) => {
      if (!files || files.length === 0) return;
      const imageFiles = Array.from(files).filter((file) => file.type.startsWith('image/'));
      if (imageFiles.length === 0) return;

      await Promise.all(
        imageFiles.map(
          (file) =>
            new Promise<void>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                const base64 = reader.result as string;
                const title = file.name.replace(/\.[^/.]+$/, '');
                addPhoto({
                  url: base64,
                  title,
                  favorite: false,
                });
                resolve();
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            })
        )
      );
    },
    [addPhoto]
  );

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFilesUpload(event.dataTransfer.files);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFilesUpload(event.target.files);
    event.target.value = '';
  };

  const handleAddAlbum = () => {
    if (!newAlbumName.trim()) return;
    addAlbum(newAlbumName);
    setNewAlbumName('');
    setShowAlbumModal(false);
  };

  const startSlideshow = () => {
    setViewMode('slideshow');
    setCurrentSlide(0);
    if (!isSlideshow) toggleSlideshow();
  };

  // Slideshow View
  if (viewMode === 'slideshow' && displayedPhotos.length > 0) {
    const currentPhoto = displayedPhotos[currentSlideIndex];

    return (
      <div className="fixed inset-0 z-50 bg-black">
        {/* Photo */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlideIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img
              src={currentPhoto.url}
              alt={currentPhoto.title || 'Photo'}
              className="w-full h-full object-contain ken-burns"
            />
          </motion.div>
        </AnimatePresence>

        {/* Controls overlay */}
        <div className="absolute inset-0 flex flex-col justify-between opacity-0 hover:opacity-100 transition-opacity duration-300">
          {/* Top bar */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
            <div className="text-white">
              {currentPhoto.title && (
                <h2 className="text-xl font-medium">{currentPhoto.title}</h2>
              )}
              <p className="text-sm text-white/70">
                {currentSlideIndex + 1} / {displayedPhotos.length}
              </p>
            </div>
            <button
              onClick={() => {
                setViewMode('grid');
                if (isSlideshow) toggleSlideshow();
              }}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Center controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setCurrentSlide((currentSlideIndex - 1 + displayedPhotos.length) % displayedPhotos.length)}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button
              onClick={() => toggleSlideshow()}
              className="p-4 rounded-full bg-white/20 hover:bg-white/30 text-white"
            >
              {isSlideshow ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
            </button>
            <button
              onClick={() => setCurrentSlide((currentSlideIndex + 1) % displayedPhotos.length)}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-center gap-2 p-4 bg-gradient-to-t from-black/60 to-transparent">
            {displayedPhotos.slice(0, 10).map((photo, i) => (
              <button
                key={photo.id}
                onClick={() => setCurrentSlide(i)}
                className={cn(
                  'w-12 h-12 rounded-lg overflow-hidden border-2 transition-all',
                  i === currentSlideIndex ? 'border-white scale-110' : 'border-transparent opacity-60'
                )}
              >
                <img src={photo.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {displayedPhotos.length > 10 && (
              <span className="text-white/60 text-sm ml-2">+{displayedPhotos.length - 10}</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto page-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pt-12 lg:pt-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">Photos</h1>
            <p className="text-[var(--text-secondary)]">
              {photos.length} photos • {albums.length} albums
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {displayedPhotos.length > 0 && (
            <Button variant="secondary" onClick={startSlideshow}>
              <Play className="w-4 h-4" />
              Slideshow
            </Button>
          )}
          <Button variant="secondary" onClick={() => setShowAlbumModal(true)}>
            <FolderPlus className="w-4 h-4" />
            New Album
          </Button>
          <Button onClick={() => setShowUploadModal(true)}>
            <Plus className="w-4 h-4" />
            Add Photo
          </Button>
        </div>
      </header>

      {/* Drag & Drop Upload */}
      <div
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'mb-6 rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-colors',
          isDragging
            ? 'border-primary-500 bg-primary-500/10'
            : 'border-[var(--border-color)] hover:border-primary-500 hover:bg-primary-500/5'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileInputChange}
        />
        <Upload className="w-6 h-6 mx-auto mb-2 text-primary-500" />
        <p className="font-medium">Drag & drop photos here</p>
        <p className="text-sm text-[var(--text-secondary)]">
          or click to browse your files. Supported formats: JPG, PNG, GIF.
        </p>
      </div>

      {/* Albums */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedAlbum(null)}
          className={cn(
            'px-4 py-2 rounded-xl whitespace-nowrap transition-colors',
            selectedAlbum === null
              ? 'bg-primary-500 text-white'
              : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
          )}
        >
          All Photos
        </button>
        <button
          onClick={() => setSelectedAlbum('favorites')}
          className={cn(
            'px-4 py-2 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2',
            selectedAlbum === 'favorites'
              ? 'bg-primary-500 text-white'
              : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
          )}
        >
          <Heart className="w-4 h-4" />
          Favorites
        </button>
        {albums.filter((a) => a.id !== 'favorites').map((album) => (
          <button
            key={album.id}
            onClick={() => setSelectedAlbum(album.id)}
            className={cn(
              'px-4 py-2 rounded-xl whitespace-nowrap transition-colors',
              selectedAlbum === album.id
                ? 'bg-primary-500 text-white'
                : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
            )}
          >
            {album.name}
          </button>
        ))}
      </div>

      {/* Slideshow settings */}
      {displayedPhotos.length > 0 && (
        <Card padding="sm" className="mb-6">
          <div className="flex items-center gap-4">
            <Clock className="w-5 h-5 text-[var(--text-muted)]" />
            <span className="text-sm text-[var(--text-secondary)]">Slideshow interval:</span>
            <div className="flex gap-2">
              {[3, 5, 10, 15].map((seconds) => (
                <button
                  key={seconds}
                  onClick={() => setSlideshowInterval(seconds)}
                  className={cn(
                    'px-3 py-1 rounded-lg text-sm transition-colors',
                    slideshowInterval === seconds
                      ? 'bg-primary-500 text-white'
                      : 'bg-[var(--surface-secondary)] hover:bg-[var(--border-color)]'
                  )}
                >
                  {seconds}s
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Photo Grid */}
      {displayedPhotos.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {displayedPhotos.map((photo, i) => (
            <motion.div
              key={photo.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[var(--surface-secondary)]"
            >
              <img
                src={photo.url}
                alt={photo.title || 'Photo'}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="flex gap-2">
                  <button
                    onClick={() => setLightboxPhoto(photo.id)}
                    className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white"
                  >
                    <Maximize2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => toggleFavorite(photo.id)}
                    className={cn(
                      'p-2 rounded-lg text-white',
                      photo.favorite ? 'bg-red-500' : 'bg-white/20 hover:bg-white/30'
                    )}
                  >
                    <Heart className={cn('w-5 h-5', photo.favorite && 'fill-current')} />
                  </button>
                  <button
                    onClick={() => removePhoto(photo.id)}
                    className="p-2 rounded-lg bg-white/20 hover:bg-red-500 text-white"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Favorite indicator */}
              {photo.favorite && (
                <div className="absolute top-2 right-2">
                  <Heart className="w-5 h-5 text-red-500 fill-current drop-shadow-lg" />
                </div>
              )}

              {/* Title */}
              {photo.title && (
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
                  <p className="text-white text-sm truncate">{photo.title}</p>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <Card className="py-16 text-center">
          <ImageIcon className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)] opacity-50" />
          <h3 className="font-display text-xl font-semibold mb-2">No photos yet</h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Add photos to start building your gallery
          </p>
          <Button onClick={() => setShowUploadModal(true)}>
            <Plus className="w-4 h-4" />
            Add Photo
          </Button>
        </Card>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
            onClick={() => setLightboxPhoto(null)}
          >
            <button
              className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              onClick={() => setLightboxPhoto(null)}
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={photos.find((p) => p.id === lightboxPhoto)?.url}
              alt=""
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Add Photo"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Photo URL"
            value={newPhotoUrl}
            onChange={(e) => setNewPhotoUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            icon={<ImageIcon className="w-4 h-4" />}
          />
          <Input
            label="Title (optional)"
            value={newPhotoTitle}
            onChange={(e) => setNewPhotoTitle(e.target.value)}
            placeholder="Enter a title for this photo"
          />
          
          {newPhotoUrl && (
            <div className="relative aspect-video rounded-xl overflow-hidden bg-[var(--surface-secondary)]">
              <img
                src={newPhotoUrl}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddPhoto}>
              <Upload className="w-4 h-4" />
              Add Photo
            </Button>
          </div>
        </div>
      </Modal>

      {/* Album Modal */}
      <Modal
        isOpen={showAlbumModal}
        onClose={() => setShowAlbumModal(false)}
        title="Create Album"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Album Name"
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            placeholder="Enter album name"
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowAlbumModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAlbum}>
              Create Album
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

