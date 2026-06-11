import { useCallback, useState } from "react";
import { Upload, ImageIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onImage: (name: string, dataUrl: string) => void;
  disabled?: boolean;
  disabledMessage?: string;
}

export default function ImageUploader({ onImage, disabled, disabledMessage }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const raw = e.target?.result as string;
        // Optimise: resize to max 2400px wide/tall, encode as JPEG q=0.88
        const img = new Image();
        img.onload = () => {
          const MAX = 2400;
          let { naturalWidth: w, naturalHeight: h } = img;
          if (w > MAX || h > MAX) {
            const ratio = Math.min(MAX / w, MAX / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d")!;
          // Smooth rendering
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);
          const optimised = canvas.toDataURL("image/jpeg", 0.88);
          onImage(file.name.replace(/\.[^.]+$/, ".jpg"), optimised);
        };
        img.src = raw;
      };
      reader.readAsDataURL(file);
    },
    [onImage]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile, disabled]
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  return (
    <label
      className={cn(
        "group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer min-h-[260px] p-8 text-center select-none",
        disabled
          ? "border-border/40 bg-secondary/30 cursor-not-allowed opacity-70"
          : dragging
          ? "border-primary bg-primary/10 scale-[1.01] shadow-lg shadow-primary/10"
          : "border-border hover:border-primary/60 hover:bg-secondary/50 bg-secondary/30"
      )}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      htmlFor="file-input"
    >
      <input
        id="file-input"
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onInputChange}
        disabled={disabled}
      />

      <div
        className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-200",
          disabled ? "bg-secondary" : dragging ? "bg-primary" : "bg-secondary group-hover:bg-primary/20"
        )}
      >
        {disabled ? (
          <AlertCircle className="w-7 h-7 text-muted-foreground" />
        ) : dragging ? (
          <Upload className="w-7 h-7 text-primary-foreground animate-bounce" />
        ) : (
          <ImageIcon className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
        )}
      </div>

      {disabled ? (
        <div>
          <p className="font-semibold text-foreground text-lg mb-1">Límite alcanzado</p>
          <p className="text-muted-foreground text-sm max-w-xs">{disabledMessage}</p>
        </div>
      ) : (
        <div>
          <p className="font-semibold text-foreground text-lg mb-1">
            {dragging ? "¡Suelta la imagen aquí!" : "Arrastra y suelta una imagen aquí"}
          </p>
          <p className="text-muted-foreground text-sm">o haz clic para explorar tu dispositivo</p>
          <p className="text-muted-foreground/60 text-xs mt-3">JPG, PNG, WEBP – máx. 20 MB</p>
        </div>
      )}
    </label>
  );
}
