import React, { createContext, useContext, ReactNode } from "react";
import { usePhotos } from "@/hooks/usePhotos";
import { Photo, Pin } from "@/types";

interface PhotosContextValue {
  photos: Photo[];
  isPremium: boolean;
  canAddPhoto: boolean;
  usedPhotos: number;
  subscriberEmail: string;
  subscriptionEnd: string;
  addPhoto: (name: string, dataUrl: string) => Photo | null;
  deletePhoto: (photoId: string) => void;
  updatePins: (photoId: string, pins: Pin[]) => void;
  activatePremium: (email: string, subscriptionEnd: string) => void;
  refreshSubscription: () => Promise<void>;
}

const PhotosContext = createContext<PhotosContextValue | null>(null);

export function PhotosProvider({ children }: { children: ReactNode }) {
  const value = usePhotos();
  return (
    <PhotosContext.Provider value={value}>{children}</PhotosContext.Provider>
  );
}

export function usePhotosContext() {
  const ctx = useContext(PhotosContext);
  if (!ctx) throw new Error("usePhotosContext must be used inside PhotosProvider");
  return ctx;
}
