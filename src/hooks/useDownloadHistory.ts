import { useState, useEffect, useCallback } from "react";

export interface DownloadRecord {
  id: string;
  photoId: string;
  photoName: string;
  type: "png" | "html";
  date: number; // timestamp
}

const STORAGE_KEY = "okfoto_downloads";

function loadRecords(): DownloadRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records: DownloadRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {}
}

export function useDownloadHistory(photoId: string) {
  const [all, setAll] = useState<DownloadRecord[]>(loadRecords);

  // Keep in sync across renders
  useEffect(() => {
    setAll(loadRecords());
  }, [photoId]);

  const records = all.filter((r) => r.photoId === photoId);

  const addRecord = useCallback(
    (photoName: string, type: "png" | "html") => {
      const record: DownloadRecord = {
        id: crypto.randomUUID(),
        photoId,
        photoName,
        type,
        date: Date.now(),
      };
      setAll((prev) => {
        const next = [record, ...prev].slice(0, 100); // keep last 100 total
        saveRecords(next);
        return next;
      });
    },
    [photoId]
  );

  const clearHistory = useCallback(() => {
    setAll((prev) => {
      const next = prev.filter((r) => r.photoId !== photoId);
      saveRecords(next);
      return next;
    });
  }, [photoId]);

  return { records, addRecord, clearHistory };
}
