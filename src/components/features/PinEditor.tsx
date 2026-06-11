import { useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pin } from "@/types";
import { X, Trash2, Link2, Tag, DollarSign } from "lucide-react";

const CURRENCIES = [
  { code: "EUR", symbol: "€" },
  { code: "USD", symbol: "$" },
  { code: "GBP", symbol: "£" },
  { code: "MXN", symbol: "MX$" },
  { code: "ARS", symbol: "AR$" },
  { code: "COP", symbol: "COL$" },
  { code: "CLP", symbol: "CL$" },
];

const PIN_COLORS = [
  "#F59E0B", // amber
  "#EF4444", // red
  "#3B82F6", // blue
  "#10B981", // green
  "#8B5CF6", // purple
  "#F97316", // orange
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#FFFFFF", // white
];

const schema = z.object({
  title: z.string().min(1, "El título es obligatorio"),
  price: z.string().optional(),
  currency: z.string().default("EUR"),
  url: z.string().optional(),
  color: z.string().default("#F59E0B"),
});

type FormData = z.infer<typeof schema>;

function normalizeUrl(raw: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "https://" + trimmed;
}

interface Props {
  pin: Pin | null;
  containerRef: React.RefObject<HTMLDivElement>;
  onUpdate: (data: Partial<Pin>) => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function PinEditor({ pin, containerRef, onUpdate, onDelete, onClose }: Props) {
  const floatRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currency: "EUR", color: "#F59E0B" },
  });

  // Auto-save on any field change
  const watchAll = watch();
  const prevPinIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (pin) {
      reset({
        title: pin.title,
        price: pin.price,
        currency: pin.currency || "EUR",
        url: pin.url,
        color: pin.color || "#F59E0B",
      });
      prevPinIdRef.current = pin.id;
    }
  }, [pin?.id]);

  // Auto-save whenever values change (after first render of this pin)
  useEffect(() => {
    if (!pin || prevPinIdRef.current !== pin.id) return;
    const timeout = setTimeout(() => {
      onUpdate({
        title: watchAll.title || "",
        price: watchAll.price || "",
        currency: watchAll.currency || "EUR",
        url: normalizeUrl(watchAll.url || ""),
        color: watchAll.color || "#F59E0B",
      });
    }, 400);
    return () => clearTimeout(timeout);
  }, [watchAll.title, watchAll.price, watchAll.currency, watchAll.url, watchAll.color]);

  if (!pin) return null;

  // Position the float near the pin on the container
  const getPosition = () => {
    if (!containerRef.current) return { top: 0, left: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const pinPxX = (pin.x / 100) * rect.width;
    const pinPxY = (pin.y / 100) * rect.height;

    const floatW = 240;
    const floatH = 340;
    const margin = 10;

    let left = pinPxX + 18;
    let top = pinPxY - 18;

    // Clamp horizontally
    if (left + floatW > rect.width - margin) {
      left = pinPxX - floatW - 18;
    }
    if (left < margin) left = margin;

    // Clamp vertically
    if (top + floatH > rect.height - margin) {
      top = rect.height - floatH - margin;
    }
    if (top < margin) top = margin;

    return { top, left };
  };

  const { top, left } = getPosition();
  const selectedColor = watch("color");

  return (
    <div
      ref={floatRef}
      className="absolute z-50 bg-card border border-border rounded-xl overflow-hidden shadow-2xl shadow-black/60"
      style={{ top, left, width: 240 }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-secondary/50">
        <div className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full border-2"
            style={{ borderColor: selectedColor, background: "transparent" }}
          />
          <h3 className="font-semibold text-[11px] text-foreground">Editar pin</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onDelete}
            className="w-5 h-5 rounded flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
            title="Eliminar pin"
          >
            <Trash2 className="w-2.5 h-2.5" />
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors border border-border/50"
          >
            <X className="w-2.5 h-2.5" />
            Salir
          </button>
        </div>
      </div>

      <div className="p-2.5 space-y-2.5">
        {/* Color picker */}
        <div>
          <label className="text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-1 block">
            Color del pin
          </label>
          <div className="flex gap-1 flex-wrap">
            {PIN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue("color", c)}
                className="w-5 h-5 rounded-full transition-all hover:scale-110"
                style={{
                  background: "transparent",
                  border: `2.5px solid ${c}`,
                  boxShadow:
                    selectedColor === c
                      ? `0 0 0 1.5px white, 0 0 0 3px ${c}`
                      : "0 0 0 1px rgba(255,255,255,0.1)",
                }}
                title={c}
              />
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
            <Tag className="w-2 h-2" />
            Nombre del producto
          </label>
          <input
            {...register("title")}
            placeholder="Ej: Camiseta azul marino"
            className="w-full bg-secondary border border-border rounded-lg px-2 py-1.5 text-[11px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          />
          {errors.title && (
            <p className="text-destructive text-[9px] mt-0.5">{errors.title.message}</p>
          )}
        </div>

        {/* Price + currency */}
        <div>
          <label className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
            <DollarSign className="w-2 h-2" />
            Precio – opcional
          </label>
          <div className="flex gap-1">
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <select
                  {...field}
                  className="bg-secondary border border-border rounded-lg px-1 py-1.5 text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary shrink-0"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol}
                    </option>
                  ))}
                </select>
              )}
            />
            <input
              {...register("price")}
              placeholder="29.99"
              inputMode="decimal"
              onKeyDown={(e) => {
                const allowed = [
                  "Backspace", "Delete", "Tab", "Escape", "Enter",
                  "ArrowLeft", "ArrowRight", "Home", "End", "."
                ];
                if (allowed.includes(e.key)) return;
                if (!/^\d$/.test(e.key)) e.preventDefault();
              }}
              className="flex-1 bg-secondary border border-border rounded-lg px-2 py-1.5 text-[11px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        </div>

        {/* URL */}
        <div>
          <label className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
            <Link2 className="w-2 h-2" />
            Enlace – opcional
          </label>
          <input
            {...register("url")}
            placeholder="tienda.com / https://tienda.com"
            className="w-full bg-secondary border border-border rounded-lg px-2 py-1.5 text-[11px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        <p className="text-[9px] text-muted-foreground/60 text-center pt-0.5">
          Los cambios se guardan automáticamente
        </p>
      </div>
    </div>
  );
}
