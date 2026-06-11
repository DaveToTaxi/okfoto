import { useState, useCallback } from "react";
import { Photo, Pin } from "@/types";
import { STORAGE_KEY, FREE_PHOTO_LIMIT } from "@/constants";

interface StoredState {
  photos: Photo[];
  isPremium: boolean;
  totalUploaded: number;
  subscriberEmail: string;
  subscriptionEnd: string;
}

function loadState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const subscriptionEnd: string = parsed.subscriptionEnd ?? "";

      // Auto-expire PRO if subscriptionEnd date has passed
      let isPremium: boolean = parsed.isPremium ?? false;
      if (isPremium && subscriptionEnd) {
        const endDate = new Date(subscriptionEnd);
        if (!isNaN(endDate.getTime()) && endDate < new Date()) {
          isPremium = false;
          console.log("[usePhotos] PRO subscription expired, reverting to free.");
        }
      }

      return {
        photos: parsed.photos ?? [],
        isPremium,
        totalUploaded: parsed.totalUploaded ?? 0,
        subscriberEmail: parsed.subscriberEmail ?? "",
        subscriptionEnd,
      };
    }
  } catch {}
  return { photos: [], isPremium: false, totalUploaded: 0, subscriberEmail: "", subscriptionEnd: "" };
}

function saveState(state: StoredState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function usePhotos() {
  const [state, setState] = useState<StoredState>(() => loadState());

  const updateState = useCallback((newState: StoredState) => {
    setState(newState);
    saveState(newState);
  }, []);

  const canAddPhoto = state.isPremium || state.totalUploaded < FREE_PHOTO_LIMIT;

  const addPhoto = useCallback(
    (name: string, dataUrl: string): Photo | null => {
      if (!canAddPhoto) return null;
      const photo: Photo = {
        id: crypto.randomUUID(),
        name,
        dataUrl,
        pins: [],
        createdAt: Date.now(),
      };
      const newState = {
        ...state,
        photos: [...state.photos, photo],
        totalUploaded: state.totalUploaded + 1,
      };
      updateState(newState);
      return photo;
    },
    [state, updateState, canAddPhoto]
  );

  const deletePhoto = useCallback(
    (photoId: string) => {
      const newState = {
        ...state,
        photos: state.photos.filter((p) => p.id !== photoId),
      };
      updateState(newState);
    },
    [state, updateState]
  );

  const updatePins = useCallback(
    (photoId: string, pins: Pin[]) => {
      const newState = {
        ...state,
        photos: state.photos.map((p) =>
          p.id === photoId ? { ...p, pins } : p
        ),
      };
      updateState(newState);
    },
    [state, updateState]
  );

  const activatePremium = useCallback(
    (email: string, subscriptionEnd: string) => {
      const newState = { ...state, isPremium: true, subscriberEmail: email, subscriptionEnd };
      updateState(newState);
    },
    [state, updateState]
  );

  const refreshSubscription = useCallback(async () => {
    // No-op for Bizum flow — status managed locally via activation codes
  }, []);

  return {
    photos: state.photos,
    isPremium: state.isPremium,
    canAddPhoto,
    usedPhotos: state.totalUploaded,
    subscriberEmail: state.subscriberEmail,
    subscriptionEnd: state.subscriptionEnd,
    addPhoto,
    deletePhoto,
    updatePins,
    activatePremium,
    refreshSubscription,
  };
}
