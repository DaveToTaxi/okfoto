import { useEffect, useRef, useState } from "react";
import { X, Download, Code2, Loader2 } from "lucide-react";
import { Pin, Photo } from "@/types";
import { downloadAsPng, downloadAsHtml, buildInteractiveHtml } from "@/lib/download";
import { cn } from "@/lib/utils";

interface Props {
  photo: Photo;
  pins: Pin[];
  onClose: () => void;
  defaultMode?: "png" | "html";
  onDownloaded?: (type: "png" | "html") => void;
}

export default function DownloadPreviewModal({ photo, pins, onClose, defaultMode = "png", onDownloaded }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mode, setMode] = useState<"png" | "html">(defaultMode);
  const [rendered, setRendered] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // PNG preview: draw image + pins onto canvas
  useEffect(() => {
    if (mode !== "png") return;
    setRendered(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const img = new Image();
    img.onload = () => {
      const MAX = 900;
      const scale = Math.min(1, MAX / img.naturalWidth);
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Responsive radius: larger on mobile viewports
      const isMobileViewport = window.innerWidth < 640;
      const baseRadius = isMobileViewport ? 16 : 9;

      pins.forEach((pin) => {
        const px = (pin.x / 100) * canvas.width;
        const py = (pin.y / 100) * canvas.height;
        const pinColor = pin.color || "#F59E0B";
        const radius = baseRadius;

        // Shadow ring
        ctx.beginPath();
        ctx.arc(px, py, radius + 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fill();

        // Transparent pin with colored border
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = "transparent";
        ctx.fill();
        ctx.strokeStyle = pinColor;
        ctx.lineWidth = isMobileViewport ? 4 : 2.5;
        ctx.stroke();

        // Label
        const currencySymbol = pin.currency || "€";
        const label = [pin.title, pin.price ? `${pin.price} ${currencySymbol}` : ""]
          .filter(Boolean)
          .join(" · ");
        if (!label) return;

        const fontSize = isMobileViewport ? Math.round(14 * scale + 6) : Math.round(11 * scale + 5);
        ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        const textWidth = ctx.measureText(label).width;
        const boxW = textWidth + (isMobileViewport ? 20 : 14);
        const boxH = isMobileViewport ? 30 : 22;
        const boxX = px + radius + 6;
        const boxY = py - boxH / 2;

        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(boxX, boxY, boxW, boxH, isMobileViewport ? 8 : 5);
        } else {
          ctx.rect(boxX, boxY, boxW, boxH);
        }
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, boxX + (isMobileViewport ? 10 : 7), py + (isMobileViewport ? 6 : 4.5));
      });

      setRendered(true);
    };
    img.src = photo.dataUrl;
  }, [photo.dataUrl, pins, mode]);

  // HTML preview: inject real HTML into iframe
  useEffect(() => {
    if (mode !== "html") return;
    setRendered(false);
    const iframe = iframeRef.current;
    if (!iframe) return;
    const htmlString = buildInteractiveHtml(photo, pins);
    const blob = new Blob([htmlString], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    iframe.onload = () => {
      setRendered(true);
      URL.revokeObjectURL(url);
    };
    iframe.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo.dataUrl, pins, mode]);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      if (mode === "png") {
        downloadAsPng(photo.dataUrl, pins, photo.name);
      } else {
        downloadAsHtml({ ...photo, pins });
      }
      onDownloaded?.(mode);
      setDownloading(false);
      onClose();
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-4xl bg-card border border-border rounded-2xl shadow-2xl shadow-black/60 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-display font-700 text-base text-foreground">Vista previa de descarga</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Así quedará tu imagen con los {pins.length} {pins.length === 1 ? "pin" : "pines"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="flex items-center gap-1 px-5 pt-4 pb-2 shrink-0">
          <button
            onClick={() => setMode("png")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
              mode === "png"
                ? "bg-primary/15 text-primary border border-primary/30"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            )}
          >
            <Download className="w-3.5 h-3.5" />
            Imagen Estática (PNG)
          </button>
          <button
            onClick={() => setMode("html")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
              mode === "html"
                ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            )}
          >
            <Code2 className="w-3.5 h-3.5" />
            Imagen Interactiva (HTML)
          </button>
        </div>

        {/* Mode description */}
        <div className="px-5 pb-3 shrink-0">
          {mode === "png" ? (
            <p className="text-xs text-muted-foreground bg-secondary/40 rounded-lg px-3 py-2 border border-border">
              <span className="text-foreground font-medium">Imagen Estática:</span> Los pines se renderizan como gráficos fijos dentro de la imagen. Ideal para compartir en redes sociales.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground bg-sky-500/5 rounded-lg px-3 py-2 border border-sky-500/20">
              <span className="text-sky-400 font-medium">Imagen Interactiva:</span> Los pines son elementos HTML interactivos con tooltips y enlaces activos. Ideal para publicar en webs.
            </p>
          )}
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-auto px-5 pb-4 min-h-0">
          <div className="relative rounded-xl overflow-hidden border border-border bg-secondary/20" style={{ minHeight: 200 }}>
            {!rendered && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-10">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            )}
            {/* PNG canvas preview */}
            <canvas
              ref={canvasRef}
              className="w-full h-auto block"
              style={{ display: mode === "png" ? "block" : "none", opacity: rendered ? 1 : 0, transition: "opacity 0.3s" }}
            />
            {/* HTML iframe preview */}
            <iframe
              ref={iframeRef}
              title="Vista previa interactiva"
              sandbox="allow-scripts allow-same-origin"
              className="w-full border-0 block"
              style={{
                display: mode === "html" ? "block" : "none",
                opacity: rendered ? 1 : 0,
                transition: "opacity 0.3s",
                height: 480,
              }}
            />
          </div>
          {mode === "html" && rendered && (
            <p className="text-center text-xs text-muted-foreground mt-2">
              * Pasa el ratón sobre los pines para ver los tooltips. Los enlaces abrirán la web del producto.
            </p>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-border shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleDownload}
            disabled={!rendered || downloading}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
              mode === "png"
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-sky-500 text-white hover:bg-sky-600"
            )}
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === "png" ? (
              <Download className="w-4 h-4" />
            ) : (
              <Code2 className="w-4 h-4" />
            )}
            {downloading
              ? "Descargando…"
              : mode === "png"
              ? "Descargar PNG"
              : "Descargar HTML"}
          </button>
        </div>
      </div>
    </div>
  );
}
