export interface Pin {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  title: string;
  price: string;
  currency: string; // e.g. "EUR", "USD"
  url: string;
  color: string; // hex color for the pin border
}

export interface Photo {
  id: string;
  name: string;
  dataUrl: string;
  pins: Pin[];
  createdAt: number;
}

export interface AppState {
  photos: Photo[];
  isPremium: boolean;
}
