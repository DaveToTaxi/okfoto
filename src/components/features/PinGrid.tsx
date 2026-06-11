import { useEffect, useRef } from "react";
import { ExternalLink, Tag, DollarSign, MapPin } from "lucide-react";
import { Pin, Photo } from "@/types";
import { cn } from "@/lib/utils";

/** Renders a cropped canvas thumbnail centred on a pin */
function PinCropCanvas({
  photo,
  pin,
  size = 180,
}: {
  photo: Photo;
  pin: Pin;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const CROP_W = size * 2;
      const CROP_H = Math.round(size * 1.2);
      canvas.width = CROP_W;
      canvas.height = CROP_H;

      // Pin absolute position in natural image pixels
      const pinX = (pin.x / 100) * img.naturalWidth;
      const pinY = (pin.y / 100) * img.naturalHeight;

      // Source crop rect
      const srcX = Math.max(0, pinX - CROP_W / 2);
      const srcY = Math.max(0, pinY - CROP_H / 2);
      const srcW = Math.min(img.naturalWidth - srcX, CROP_W);
      const srcH = Math.min(img.naturalHeight - srcY, CROP_H);

      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, CROP_W, CROP_H);

      // Pin marker on the crop
      const dotX = Math.min(CROP_W - 10, Math.max(10, pinX - srcX));
      const dotY = Math.min(CROP_H - 10, Math.max(10, pinY - srcY));
      const pinColor = pin.color || "#F59E0B";

      // Outer shadow
      ctx.beginPath();
      ctx.arc(dotX, dotY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fill();

      // Transparent circle with colored border
      ctx.beginPath();
      ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
      ctx.fillStyle = "transparent";
      ctx.fill();
      ctx.strokeStyle = pinColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };
    img.src = photo.dataUrl;
  }, [photo.dataUrl, pin.x, pin.y, pin.color, size]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-cover block"
      style={{ height: 110 }}
    />
  );
}

interface Props {
  photo: Photo;
  pins: Pin[];
  selectedPinId: string | null;
  onSelectPin: (pin: Pin) => void;
}

export default function PinGrid({ photo, pins, selectedPinId, onSelectPin }: Props) {
  if (pins.length === 0) {
    return (
      <div className="py-12 text-center">
        <MapPin className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          Aún no hay pines. Haz clic en la imagen para crear el primero.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-4">
      {pins.map((pin) => {
        const isSelected = selectedPinId === pin.id;
        return (
          <button
            key={pin.id}
            onClick={() => onSelectPin(pin)}
            className={cn(
              "group text-left rounded-xl overflow-hidden border transition-all duration-200 focus:outline-none",
              "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5",
              isSelected
                ? "border-primary shadow-lg shadow-primary/15 ring-1 ring-primary/40"
                : "border-border bg-secondary/30"
            )}
          >
            {/* Crop thumbnail */}
            <div className="relative overflow-hidden bg-secondary" style={{ height: 110 }}>
              <PinCropCanvas photo={photo} pin={pin} size={180} />
              {/* Selected badge */}
              {isSelected && (
                <div
                  className="absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center bg-card"
                  style={{ borderColor: pin.color || "#F59E0B" }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: pin.color || "#F59E0B" }}
                  />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-2.5 space-y-1">
              {/* Title */}
              <div className="flex items-start gap-1.5">
                <Tag
                  className="w-3 h-3 mt-0.5 shrink-0"
                  style={{ color: pin.color || "#F59E0B" }}
                />
                <p className="text-xs font-semibold text-foreground leading-tight line-clamp-2 flex-1">
                  {pin.title || (
                    <span className="text-muted-foreground italic">Sin título</span>
                  )}
                </p>
              </div>

              {/* Price */}
              {pin.price && (
                <div className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3 shrink-0 text-muted-foreground" />
                  <span
                    className="text-sm font-bold leading-none"
                    style={{ color: pin.color || "#F59E0B" }}
                  >
                    {pin.price} {pin.currency || "€"}
                  </span>
                </div>
              )}

              {/* Link */}
              {pin.url && (
                <div className="flex items-center gap-1">
                  <ExternalLink className="w-3 h-3 shrink-0 text-sky-400" />
                  <a
                    href={pin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs text-sky-400 hover:text-sky-300 hover:underline truncate leading-none"
                  >
                    {pin.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </a>
                </div>
              )}
            </div>

            {/* Bottom accent */}
            <div
              className="h-0.5 w-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: pin.color || "#F59E0B" }}
            />
          </button>
        );
      })}
    </div>
  );
}
