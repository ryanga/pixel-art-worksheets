import { useState, useCallback } from 'react';

const STORAGE_KEY = 'pixelart-custom-images';
const MAX_IMAGES = 50;

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    // Corrupted data — clear it and start fresh
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveToStorage(images) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('Could not save: browser storage is full. Try deleting some custom images.');
    } else {
      console.error('Failed to save custom images to localStorage:', e);
    }
  }
}

export default function useCustomImages() {
  const [customImages, setCustomImages] = useState(() => loadFromStorage());

  const addImage = useCallback(({ name, grid }) => {
    setCustomImages((prev) => {
      if (prev.length >= MAX_IMAGES) return prev;
      const next = [
        ...prev,
        { id: 'custom-' + crypto.randomUUID(), name, emoji: '', grid },
      ];
      saveToStorage(next);
      return next;
    });
  }, []);

  const deleteImage = useCallback((id) => {
    setCustomImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      saveToStorage(next);
      return next;
    });
  }, []);

  const resetImages = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setCustomImages([]);
  }, []);

  return { customImages, addImage, deleteImage, resetImages };
}
