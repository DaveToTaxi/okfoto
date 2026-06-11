import { useState, useCallback, useRef, useEffect } from "react";
import { Pin } from "@/types";
import { cn } from "@/lib/utils";
import { ExternalLink, ShoppingBag } from "lucide-react";

// ── Rich tooltip with cropped image zone ─────────────────────────────────────
function PinTooltip({
  pin,
  photoDataUrl,
}: {
  pin: Pin;
  photoDataUrl?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinColor = pin.color || "#F59E0B";

  // Render cropped zone centred on pin
  useEffect(() => {
    if (!photoDataUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const CW = 220; // canvas output width
      const CH = 110; // canvas output height
      canvas.width = CW;
      canvas.height = CH;

      const pinX = (pin.x / 100) * img.naturalWidth;
      const pinY = (pin.y / 100) * img.naturalHeight;

      // Source region — 280×140 gives a closer zoom (same as downloaded HTML)
      const srcW = 280;
      const srcH = 140;
      const srcX = Math.max(0, Math.min(img.naturalWidth - srcW, pinX - srcW / 2));
      const srcY = Math.max(0, Math.min(img.naturalHeight - srcH, pinY - srcH / 2));

      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, CW, CH);

      // Subtle dark vignette so text is readable
      const grad = ctx.createLinearGradient(0, 0, 0, CH);
      grad.addColorStop(0, "rgba(0,0,0,0.08)");
      grad.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CW, CH);

      // Pin dot on the crop — scale factor matches 220/280
      const scale = CW / srcW;
      const dotX = Math.min(CW - 8, Math.max(8, (pinX - srcX) * scale));
      const dotY = Math.min(CH - 8, Math.max(8, (pinY - srcY) * scale));
      ctx.beginPath();
      ctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = "transparent";
      ctx.fill();
      ctx.strokeStyle = pinColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    img.src = photoDataUrl;
  }, [photoDataUrl, pin.x, pin.y, pin.color]);

  const hasShopLink = !!pin.url;

  return (
    <div
      className="absolute z-30 bottom-full mb-3 left-1/2 -translate-x-1/2 pointer-events-auto"
      style={{ width: 220 }}
    >
      {/* Card */}
      <div
        className="rounded-2xl overflow-hidden border shadow-2xl shadow-black/70"
        style={{
          borderColor: `${pinColor}40`,
          background: "rgba(15,23,42,0.97)",
          backdropFilter: "blur(12px)",
          animation: "pinTooltipIn 0.18s cubic-bezier(0.34,1.56,0.64,1) both",
        }}
      >
        {/* Crop image */}
        {photoDataUrl && (
          <div className="relative overflow-hidden" style={{ height: 110 }}>
            <canvas
              ref={canvasRef}
              className="w-full block"
              style={{ height: 110 }}
            />
          </div>
        )}

        {/* Info block */}
        <div className="px-3 py-2.5 space-y-1.5">
          {/* Title */}
          {pin.title && (
            <p
              className="text-sm font-bold text-white leading-snug line-clamp-2"
            >
              {pin.title}
            </p>
          )}

          {/* Price */}
          {pin.price && (
            <p
              className="text-xl font-extrabold leading-none"
              style={{ color: pinColor }}
            >
              {pin.price}{" "}
              <span className="text-sm font-semibold">{pin.currency || "€"}</span>
            </p>
          )}

          {/* "Ir a tienda" button */}
          {hasShopLink && (
            <a
              href={pin.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-1 flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: pinColor }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Ir a tienda
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          )}
        </div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center">
        <div
          className="w-3 h-2"
          style={{
            borderLeft: "6px solid transparent",
            borderRight: "6px solid transparent",
            borderTop: `6px solid ${pinColor}40`,
          }}
        />
      </div>
    </div>
  );
}

// Detect touch/mobile once
const isTouchDevice = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

interface Props {
  pins: Pin[];
  photoDataUrl?: string;
  onAddPin: (x: number, y: number) => void;
  onSelectPin: (pin: Pin) => void;
  onMovePin: (id: string, x: number, y: number) => void;
  editingPinId?: string | null;
  readOnly?: boolean;
}

export default function PinMarker({
  pins,
  photoDataUrl,
  onAddPin,
  onSelectPin,
  onMovePin,
  editingPinId,
  readOnly,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const draggingRef = useRef<{ id: string; startX: number; startY: number } | null>(null);
  const didDragRef = useRef(false);

  const getRelativePos = (clientX: number, clientY: number) => {
    const rect = containerRef.current!.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly || didDragRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest(".pin-btn")) return;
    const { x, y } = getRelativePos(e.clientX, e.clientY);
    onAddPin(x, y);
  };

  const handlePinMouseDown = (e: React.MouseEvent, pin: Pin) => {
    if (readOnly) return;
    // Touch devices handled by onTouchStart — mouse-down only for pointer:fine (desktop)
    if (window.matchMedia("(pointer: coarse)").matches) return;
    e.stopPropagation();
    e.preventDefault();
    didDragRef.current = false;
    draggingRef.current = { id: pin.id, startX: e.clientX, startY: e.clientY };

    const handleMouseMove = (me: MouseEvent) => {
      const dx = me.clientX - draggingRef.current!.startX;
      const dy = me.clientY - draggingRef.current!.startY;
      if (!didDragRef.current && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        didDragRef.current = true;
      }
      if (didDragRef.current) {
        const { x, y } = getRelativePos(me.clientX, me.clientY);
        onMovePin(pin.id, x, y);
      }
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      if (!didDragRef.current) {
        onSelectPin(pin);
      }
      draggingRef.current = null;
      setTimeout(() => { didDragRef.current = false; }, 0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <>
      {/* Keyframe for tooltip entry */}
      <style>{`
        @keyframes pinTooltipIn {
          from { opacity: 0; transform: translateY(6px) scale(0.92); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
      `}</style>

      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className={cn("absolute inset-0 z-10", !readOnly && "cursor-crosshair")}
      >
        {pins.map((pin) => {
          const pinColor = pin.color || "#F59E0B";
          const isEditing = editingPinId === pin.id;
          const showTooltip = hoveredId === pin.id && !isEditing && (pin.title || pin.price || pin.url);

          return (
            <div
              key={pin.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              onMouseEnter={() => setHoveredId(pin.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Glow ring (always visible, pulses on hover/active) */}
              <span
                className={cn(
                  "absolute inset-0 rounded-full transition-opacity duration-200",
                  isTouchDevice ? "-m-2.5" : "-m-1.5",
                  showTooltip ? "opacity-100" : "opacity-0"
                )}
                style={{ background: `${pinColor}22`, boxShadow: `0 0 0 4px ${pinColor}18` }}
              />

              {/* Pin circle — transparent fill, colored border only */}
              <button
                className={cn(
                  "pin-btn relative rounded-full transition-all duration-150 z-20 select-none",
                  isTouchDevice ? "w-7 h-7" : "w-5 h-5",
                  isEditing ? "scale-125" : isTouchDevice ? "active:scale-110" : "hover:scale-125"
                )}
                style={{
                  background: "transparent",
                  border: `${isTouchDevice ? 3 : 2.5}px solid ${pinColor}`,
                  boxShadow: `0 0 0 ${isTouchDevice ? 2 : 1.5}px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.45)`,
                }}
                onMouseDown={(e) => handlePinMouseDown(e, pin)}
                onTouchStart={(e) => {
                  if (readOnly) return;
                  e.stopPropagation();
                  const touch = e.touches[0];
                  let moved = false;

                  const onTouchMove = (me: TouchEvent) => {
                    me.preventDefault();
                    const t = me.touches[0];
                    const dx = t.clientX - touch.clientX;
                    const dy = t.clientY - touch.clientY;
                    if (!moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) moved = true;
                    if (moved && containerRef.current) {
                      const rect = containerRef.current.getBoundingClientRect();
                      const x = Math.round(Math.min(100, Math.max(0, ((t.clientX - rect.left) / rect.width) * 100)) * 100) / 100;
                      const y = Math.round(Math.min(100, Math.max(0, ((t.clientY - rect.top) / rect.height) * 100)) * 100) / 100;
                      onMovePin(pin.id, x, y);
                    }
                  };

                  const onTouchEnd = () => {
                    window.removeEventListener("touchmove", onTouchMove);
                    window.removeEventListener("touchend", onTouchEnd);
                    if (!moved) onSelectPin(pin);
                  };

                  window.addEventListener("touchmove", onTouchMove, { passive: false });
                  window.addEventListener("touchend", onTouchEnd);
                }}
                onClick={(e) => e.stopPropagation()}
              />

              {/* Rich tooltip */}
              {showTooltip && (
                <PinTooltip pin={pin} photoDataUrl={photoDataUrl} />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
