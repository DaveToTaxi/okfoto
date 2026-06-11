import { useState, useRef, useEffect, useCallback, WheelEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Download,
  Code2,
  Info,
  Trash2,
  Share2,
  MessageCircle,
  Twitter,
  Instagram,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  LayoutGrid,
  List,
} from "lucide-react";
import { APP_NAME } from "@/constants";
import { Pin } from "@/types";
import { usePhotosContext } from "@/context/PhotosContext";
import PinMarker from "@/components/features/PinMarker";
import PinEditor from "@/components/features/PinEditor";
import DownloadPreviewModal from "@/components/features/DownloadPreviewModal";
import DownloadHistory from "@/components/features/DownloadHistory";
import PinGrid from "@/components/features/PinGrid";
import { useDownloadHistory } from "@/hooks/useDownloadHistory";
import { cn } from "@/lib/utils";

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.25;

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { photos, updatePins } = usePhotosContext();
  const photo = photos.find((p) => p.id === id);

  const [pins, setPins] = useState<Pin[]>(photo?.pins ?? []);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Zoom & pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const panStart = useRef({ mouseX: 0, mouseY: 0, panX: 0, panY: 0 });
  // Mirror zoom/pan into refs so non-passive touch handlers can read them
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { panRef.current = pan; }, [pan]);

  // Download history
  const { records, addRecord, clearHistory } = useDownloadHistory(id ?? "");

  // Auto-save whenever pins change
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!photo) return;
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(() => {
      updatePins(photo.id, pins);
    }, 600);
    return () => {
      if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    };
  }, [pins]);

  // Reset zoom/pan when photo changes
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [id]);

  // ── Pinch-to-zoom (non-passive touch listeners) ───────────────
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    let pinchDist = 0;
    let pinchMidX = 0;
    let pinchMidY = 0;
    let singleStartX = 0;
    let singleStartY = 0;
    let singlePanX = 0;
    let singlePanY = 0;
    let touchMoved = false;
    let isPinching = false;

    const getTouchDist = (t: TouchList) => {
      const dx = t[0].clientX - t[1].clientX;
      const dy = t[0].clientY - t[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onTouchStart = (e: globalThis.TouchEvent) => {
      touchMoved = false;
      isPinching = e.touches.length === 2;
      if (isPinching) {
        pinchDist = getTouchDist(e.touches);
        pinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        pinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      } else if (e.touches.length === 1 && zoomRef.current > 1) {
        singleStartX = e.touches[0].clientX;
        singleStartY = e.touches[0].clientY;
        singlePanX = panRef.current.x;
        singlePanY = panRef.current.y;
      }
    };

    const onTouchMove = (e: globalThis.TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const newDist = getTouchDist(e.touches);
        const ratio = newDist / pinchDist;
        const newMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const newMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

        setZoom((prev) => {
          const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev * ratio));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
        setPan((prev) => ({
          x: prev.x + (newMidX - pinchMidX),
          y: prev.y + (newMidY - pinchMidY),
        }));

        pinchDist = newDist;
        pinchMidX = newMidX;
        pinchMidY = newMidY;
        touchMoved = true;
      } else if (e.touches.length === 1 && zoomRef.current > 1 && !isPinching) {
        const dx = e.touches[0].clientX - singleStartX;
        const dy = e.touches[0].clientY - singleStartY;
        if (!touchMoved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) touchMoved = true;
        if (touchMoved) {
          e.preventDefault();
          setPan({ x: singlePanX + dx, y: singlePanY + dy });
        }
      }
    };

    const onTouchEnd = () => {
      isPinching = false;
      // Slight delay so PinMarker's click handler can check touchMoved
      setTimeout(() => { touchMoved = false; }, 50);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  if (!photo) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">Foto no encontrada.</p>
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  const selectedPin = pins.find((p) => p.id === selectedPinId) ?? null;

  const handleAddPin = (x: number, y: number) => {
    const newPin: Pin = {
      id: crypto.randomUUID(),
      x,
      y,
      title: "",
      price: "",
      currency: "EUR",
      url: "",
      color: "#F59E0B",
    };
    setPins((prev) => [...prev, newPin]);
    setSelectedPinId(newPin.id);
  };

  const handleUpdatePin = useCallback((data: Partial<Pin>) => {
    setPins((prev) =>
      prev.map((p) =>
        p.id === selectedPinId ? { ...p, ...data } : p
      )
    );
  }, [selectedPinId]);

  const handleDeletePin = () => {
    setPins((prev) => prev.filter((p) => p.id !== selectedPinId));
    setSelectedPinId(null);
    toast.success("Pin eliminado.");
  };

  const handleMovePin = useCallback((pinId: string, x: number, y: number) => {
    setPins((prev) =>
      prev.map((p) => (p.id === pinId ? { ...p, x, y } : p))
    );
  }, []);

  const handleDownloadPng = () => setPreviewMode("png");
  const handleDownloadHtml = () => setPreviewMode("html");

  const handleDownloadConfirmed = (type: "png" | "html") => {
    addRecord(photo.name, type);
  };

  const [previewMode, setPreviewMode] = useState<"png" | "html" | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareDropLeft, setShareDropLeft] = useState(false);
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const [pinView, setPinView] = useState<"list" | "grid">("list");

  // ── Zoom helpers ──────────────────────────────────────────────
  const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const applyZoom = (delta: number) => {
    setZoom((prev) => {
      const next = clampZoom(prev + delta);
      // Re-centre pan when zooming out to 1x
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
    applyZoom(delta);
  };

  // Pan with middle-mouse-button drag or shift+drag
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const isMiddle = e.button === 1;
    const isShift = e.shiftKey && e.button === 0;
    if ((!isMiddle && !isShift) || zoom === 1) return;
    e.preventDefault();
    isPanning.current = true;
    panStart.current = { mouseX: e.clientX, mouseY: e.clientY, panX: pan.x, panY: pan.y };

    const onMove = (ev: MouseEvent) => {
      if (!isPanning.current) return;
      setPan({
        x: panStart.current.panX + (ev.clientX - panStart.current.mouseX),
        y: panStart.current.panY + (ev.clientY - panStart.current.mouseY),
      });
    };
    const onUp = () => {
      isPanning.current = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // ── Share ─────────────────────────────────────────────────────
  const shareUrl = "https://okfoto.es";
  const shareText = `Mira este catálogo de productos interactivo creado con ${APP_NAME} 📸 — Etiqueta productos en tus fotos con precios y enlaces.`;

  const handleShareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText + "\n" + shareUrl)}`, "_blank", "noopener noreferrer");
  };
  const handleShareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, "_blank", "noopener noreferrer");
  };
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      toast.success("¡Texto copiado! Pégalo en Instagram.");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("No se pudo copiar al portapapeles.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {previewMode && (
        <DownloadPreviewModal
          photo={{ ...photo, pins }}
          pins={pins}
          defaultMode={previewMode}
          onClose={() => setPreviewMode(null)}
          onDownloaded={handleDownloadConfirmed}
        />
      )}

      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <div className="flex-1 min-w-0 overflow-hidden">
          <h1 className="font-display font-700 text-base sm:text-lg text-foreground truncate leading-tight">
            {photo.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground mt-0.5">
            <span>{pins.length} {pins.length === 1 ? "pin" : "pines"}</span>
            <span className="hidden sm:inline">–</span>
            <span className="text-green-400">Guardado ✓</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Share button */}
          <div className="relative">
            <button
              ref={shareButtonRef}
              onClick={() => {
                if (!shareOpen && shareButtonRef.current) {
                  const rect = shareButtonRef.current.getBoundingClientRect();
                  // If there's less than 220px to the right, open to the left
                  setShareDropLeft(window.innerWidth - rect.right < 220);
                }
                setShareOpen((v) => !v);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-secondary text-foreground hover:bg-secondary/80 border border-border transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Compartir
            </button>
            {shareOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShareOpen(false)} />
                <div className={cn("absolute top-full mt-2 z-30 bg-card border border-border rounded-2xl shadow-2xl shadow-black/40 overflow-hidden w-52", shareDropLeft ? "left-0" : "right-0")}>
                  <div className="px-4 py-3 border-b border-border bg-secondary/40">
                    <p className="text-xs font-semibold text-foreground">Compartir OKFoto.es</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">{shareText.slice(0, 60)}…</p>
                  </div>
                  <div className="py-1">
                    <button onClick={() => { handleShareWhatsApp(); setShareOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 transition-colors">
                      <span className="w-7 h-7 rounded-lg bg-green-500/15 flex items-center justify-center shrink-0"><MessageCircle className="w-3.5 h-3.5 text-green-400" /></span>
                      WhatsApp
                    </button>
                    <button onClick={() => { handleShareTwitter(); setShareOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 transition-colors">
                      <span className="w-7 h-7 rounded-lg bg-sky-500/15 flex items-center justify-center shrink-0"><Twitter className="w-3.5 h-3.5 text-sky-400" /></span>
                      Twitter / X
                    </button>
                    <button onClick={() => { handleCopyLink(); setShareOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 transition-colors">
                      <span className="w-7 h-7 rounded-lg bg-fuchsia-500/15 flex items-center justify-center shrink-0">
                        {copied ? <Check className="w-3.5 h-3.5 text-fuchsia-400" /> : <Instagram className="w-3.5 h-3.5 text-fuchsia-400" />}
                      </span>
                      Instagram (copiar)
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button onClick={handleDownloadPng} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-secondary text-foreground hover:bg-secondary/80 border border-border transition-colors">
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Imagen </span>Estática
          </button>
          <button onClick={handleDownloadHtml} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Imagen </span>Interactiva
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="space-y-3">
        {/* Info + zoom controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex-1 flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2 border border-border min-w-0">
            <Info className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate hidden sm:inline">Clic para crear pin · Arrastra pin para moverlo · <kbd className="font-mono bg-secondary px-1 rounded">Ctrl</kbd>+rueda para zoom · <kbd className="font-mono bg-secondary px-1 rounded">Shift</kbd>+arrastre para mover vista</span>
            <span className="truncate sm:hidden">Toca para crear pin · Pellizca con 2 dedos para hacer zoom · Arrastra con 1 dedo para mover vista</span>
          </div>
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-secondary/50 border border-border rounded-lg px-2 py-1.5 shrink-0">
            <button
              onClick={() => applyZoom(-ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-40 transition-colors"
              title="Reducir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono text-foreground w-10 text-center select-none">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => applyZoom(ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-40 transition-colors"
              title="Aumentar zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={resetView}
              disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
              className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-40 transition-colors ml-0.5"
              title="Restablecer vista"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Zoom viewport */}
        <div
          ref={viewportRef}
          className="relative rounded-2xl overflow-hidden border border-border bg-secondary/30 shadow-xl shadow-black/20"
          style={{ cursor: zoom > 1 ? "grab" : "default" }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
        >
          {/* Transformable inner */}
          <div
            ref={imageContainerRef}
            className="relative"
            style={{
              transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
              transformOrigin: "top left",
              transition: isPanning.current ? "none" : "transform 0.1s ease-out",
            }}
          >
            <img
              src={photo.dataUrl}
              alt={photo.name}
              className="w-full h-auto block"
              draggable={false}
            />
            <PinMarker
              pins={pins}
              photoDataUrl={photo.dataUrl}
              onAddPin={handleAddPin}
              onSelectPin={(pin) =>
                setSelectedPinId((prev) => (prev === pin.id ? null : pin.id))
              }
              onMovePin={handleMovePin}
              editingPinId={selectedPinId}
            />

            {/* Floating PinEditor */}
            {selectedPin && (
              <PinEditor
                pin={selectedPin}
                containerRef={imageContainerRef}
                onUpdate={handleUpdatePin}
                onDelete={handleDeletePin}
                onClose={() => setSelectedPinId(null)}
              />
            )}
          </div>
        </div>

        {/* Pin list / grid */}
        {pins.length > 0 && (
          <div className="bg-card border border-border rounded-2xl overflow-hidden mt-4">
            <div className="px-4 py-3 border-b border-border bg-secondary/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-semibold text-foreground">Pines ({pins.length})</h3>
                {/* View toggle */}
                <div className="flex items-center gap-0.5 bg-secondary rounded-lg p-0.5">
                  <button
                    onClick={() => setPinView("list")}
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center transition-colors",
                      pinView === "list"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title="Vista lista"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPinView("grid")}
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center transition-colors",
                      pinView === "grid"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title="Vista cuadrícula"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <button
                onClick={() => {
                  if (confirm("¿Eliminar todos los pines?")) {
                    setPins([]);
                    setSelectedPinId(null);
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Eliminar todos
              </button>
            </div>

            {pinView === "list" ? (
              <ul className="divide-y divide-border flex flex-wrap">
                {pins.map((pin) => (
                  <li key={pin.id} className="min-w-[180px] flex-1">
                    <button
                      onClick={() => {
                        setSelectedPinId((prev) => (prev === pin.id ? null : pin.id));
                        // Scroll up to the image so the floating editor is visible
                        viewportRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50 transition-colors",
                        selectedPinId === pin.id && "bg-primary/10"
                      )}
                    >
                      <span
                        className="w-5 h-5 rounded-full border-2 shrink-0"
                        style={{ borderColor: pin.color || "#F59E0B", background: "transparent" }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {pin.title || <span className="text-muted-foreground italic">Sin nombre</span>}
                        </p>
                        {pin.price && (
                          <p className="text-xs font-semibold" style={{ color: pin.color || "#F59E0B" }}>
                            {pin.price} {pin.currency || "€"}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <PinGrid
                photo={photo}
                pins={pins}
                selectedPinId={selectedPinId}
                onSelectPin={(pin) => {
                  setSelectedPinId((prev) => (prev === pin.id ? null : pin.id));
                  viewportRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              />
            )}
          </div>
        )}

        {/* Download history */}
        <DownloadHistory records={records} onClear={clearHistory} />
      </div>
    </div>
  );
}
