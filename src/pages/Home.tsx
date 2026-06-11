import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Crown,
  ArrowRight,
  Download,
  Code2,
  Tag,
  Zap,
  Share2,
  History,
  ZoomIn,
  LayoutGrid,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import ImageUploader from "@/components/features/ImageUploader";
import PhotoGallery from "@/components/features/PhotoGallery";
import { usePhotosContext } from "@/context/PhotosContext";
import { FREE_PHOTO_LIMIT, SUBSCRIPTION_PRICE } from "@/constants";
import heroProductsImg from "@/assets/hero-products.jpg";
import { cn } from "@/lib/utils";
import { X, UploadCloud, MapPin as PinIcon, PackageCheck } from "lucide-react";

const ONBOARDING_KEY = "okfoto_onboarding_done";

// ── Onboarding steps ──────────────────────────────────────────
const STEPS = [
  {
    icon: UploadCloud,
    color: "#3B82F6",
    step: "1",
    title: "Sube una foto",
    desc: "Arrastra o selecciona cualquier imagen de producto.",
  },
  {
    icon: PinIcon,
    color: "#F59E0B",
    step: "2",
    title: "Añade pines",
    desc: "Haz clic sobre la imagen para etiquetar cada producto con título, precio y enlace.",
  },
  {
    icon: PackageCheck,
    color: "#10B981",
    step: "3",
    title: "Descarga y comparte",
    desc: "Exporta como PNG estático o HTML interactivo con botones de compra.",
  },
];

// ── Onboarding banner ─────────────────────────────────────────
function OnboardingBanner({ onDismiss }: { onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);

  // Trigger entry animation on mount
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const dismiss = () => {
    setVisible(false);
    setTimeout(onDismiss, 320); // wait for exit animation
  };

  return (
    <div
      className="overflow-hidden transition-all duration-300 ease-out"
      style={{
        maxHeight: visible ? 400 : 0,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-12px)",
      }}
    >
      <div className="relative rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/8 via-card to-blue-500/5 p-5 sm:p-6 mb-6 shadow-lg shadow-primary/10">
        {/* Dismiss */}
        <button
          onClick={dismiss}
          className="absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
          title="No volver a mostrar"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Header */}
        <div className="mb-5 pr-6">
          <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-2">
            <Zap className="w-3 h-3" />
            ¡Bienvenido a OKFoto.es!
          </div>
          <h3 className="font-display font-bold text-base text-foreground leading-snug">
            Convierte tus fotos en catálogos interactivos en 3 pasos
          </h3>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STEPS.map((s, i) => (
            <div key={s.step} className="flex sm:flex-col items-start sm:items-center sm:text-center gap-3 sm:gap-2">
              {/* Connector line (desktop only) */}
              <div className="relative flex sm:flex-col items-center sm:items-center gap-2 sm:gap-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 relative z-10"
                  style={{ background: `${s.color}18`, border: `1.5px solid ${s.color}40` }}
                >
                  <s.icon className="w-4 h-4" style={{ color: s.color }} />
                </div>
                {/* Connector arrow between steps on desktop */}
                {i < STEPS.length - 1 && (
                  <div
                    className="hidden sm:block absolute left-full top-1/2 -translate-y-1/2 w-full h-px ml-2"
                    style={{ background: `linear-gradient(to right, ${s.color}40, transparent)` }}
                  />
                )}
              </div>
              <div className="flex-1 sm:flex-none">
                <div className="flex sm:justify-center items-center gap-1.5 mb-0.5">
                  <span
                    className="text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
                    style={{ background: `${s.color}22`, color: s.color }}
                  >
                    {s.step}
                  </span>
                  <p className="text-sm font-bold text-foreground">{s.title}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA hint */}
        <p className="mt-4 text-center text-xs text-muted-foreground/70">
          Empieza subiendo una foto abajo · 3 fotos gratis sin registro
        </p>
      </div>
    </div>
  );
}

// ── Example pins for the hero mockup ──────────────────────────
const DEMO_PINS = [
  { id: "a", x: 28, y: 32, color: "#F59E0B", title: "Camisa Lino Premium", price: "49.99", currency: "€" },
  { id: "b", x: 72, y: 58, color: "#3B82F6", title: "Zapatillas Urban", price: "89.00", currency: "€" },
  { id: "c", x: 38, y: 72, color: "#10B981", title: "Bolso Minimal Cuero", price: "129.00", currency: "€" },
];

// ── Features data ─────────────────────────────────────────────
const FEATURES = [
  {
    icon: Tag,
    color: "#F59E0B",
    title: "Pines interactivos",
    desc: "Coloca pines sobre cualquier producto con título, precio y enlace directo a la tienda.",
  },
  {
    icon: Download,
    color: "#10B981",
    title: "Imagen Estática",
    desc: "Descarga un PNG con los pines integrados, listo para compartir en redes sociales.",
  },
  {
    icon: Code2,
    color: "#3B82F6",
    title: "Imagen Interactiva",
    desc: "Exporta un archivo HTML con tooltips y botones clicables para publicar en tu web.",
  },
  {
    icon: ZoomIn,
    color: "#8B5CF6",
    title: "Zoom y panorámica",
    desc: "Acerca la imagen con Ctrl+rueda o pellizco táctil para colocar pines con precisión.",
  },
  {
    icon: LayoutGrid,
    color: "#EC4899",
    title: "Vista cuadrícula",
    desc: "Visualiza todos los pines como tarjetas con miniatura recortada, precio y enlace.",
  },
  {
    icon: History,
    color: "#06B6D4",
    title: "Historial de descargas",
    desc: "Consulta todas tus descargas anteriores con fecha, tipo y nombre de archivo.",
  },
  {
    icon: Share2,
    color: "#F97316",
    title: "Compartir en redes",
    desc: "Comparte directamente en WhatsApp, Twitter/X o copia el texto para Instagram.",
  },
  {
    icon: Zap,
    color: "#EF4444",
    title: "Ultra rápido",
    desc: "Todo funciona en el navegador, sin servidores. Tus fotos nunca salen de tu dispositivo.",
  },
];

// ── Hero pin mockup overlay ───────────────────────────────────
function HeroPinMockup() {
  // Progressive pin appearance: one pin every 800ms starting after 700ms
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    DEMO_PINS.forEach((_, i) => {
      timers.push(
        setTimeout(() => setVisibleCount(i + 1), 700 + i * 800)
      );
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="relative rounded-2xl overflow-visible shadow-2xl shadow-black/50 border border-white/10">
      {/* Photo */}
      <img
        src={heroProductsImg}
        alt="Foto con pines de producto"
        className="w-full h-auto block rounded-2xl"
        style={{ maxHeight: 380, objectFit: "cover" }}
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/30 via-transparent to-black/10 pointer-events-none" />

      {/* Progressive pins */}
      {DEMO_PINS.map((pin, i) => {
        const isVisible = i < visibleCount;
        return (
          <div
            key={pin.id}
            className="absolute group"
            style={{
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              // Spring-bounce scale + fade in on appearance
              transform: isVisible
                ? "translate(-50%, -50%) scale(1)"
                : "translate(-50%, -50%) scale(0.2)",
              opacity: isVisible ? 1 : 0,
              transition: isVisible
                ? "opacity 320ms ease, transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)"
                : "none",
              // Tooltip hover still works after pin appears
              pointerEvents: isVisible ? "auto" : "none",
            }}
          >
            {/* Cursor-drop ripple: 1-time expanding ring on entry */}
            {isVisible && (
              <span
                className="absolute rounded-full pointer-events-none"
                style={{
                  inset: "-10px",
                  background: pin.color,
                  opacity: 0,
                  animation: "pinDrop 0.6s ease-out forwards",
                  animationDelay: "0ms",
                }}
              />
            )}

            {/* Continuous pulse ring (starts after drop animation) */}
            {isVisible && (
              <span
                className="absolute inset-0 -m-2 rounded-full animate-ping opacity-25"
                style={{
                  background: pin.color,
                  animationDelay: "0.6s",
                  animationDuration: "2.4s",
                }}
              />
            )}

            {/* Pin dot */}
            <div
              className="relative w-6 h-6 rounded-full border-[2.5px] bg-black/20 backdrop-blur-sm shadow-lg cursor-pointer transition-transform duration-200 group-hover:scale-125"
              style={{
                borderColor: pin.color,
                boxShadow: `0 0 0 2px rgba(0,0,0,0.4), 0 4px 12px ${pin.color}55`,
              }}
            />

            {/* Tooltip card */}
            <div
              className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-y-0 translate-y-1"
              style={{ width: 180, zIndex: 20 }}
            >
              <div
                className="rounded-xl overflow-hidden border shadow-xl"
                style={{
                  background: "rgba(15,23,42,0.96)",
                  backdropFilter: "blur(12px)",
                  borderColor: `${pin.color}40`,
                }}
              >
                <div className="px-3 py-2.5 space-y-1">
                  <p className="text-xs font-bold text-white leading-tight">{pin.title}</p>
                  <p
                    className="text-lg font-extrabold leading-none"
                    style={{ color: pin.color }}
                  >
                    {pin.price}{" "}
                    <span className="text-sm font-semibold">{pin.currency}</span>
                  </p>
                  <div
                    className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg text-[11px] font-bold text-white"
                    style={{ background: pin.color }}
                  >
                    <ShoppingBag className="w-3 h-3" />
                    Ir a tienda ↗
                  </div>
                </div>
              </div>
              <div className="flex justify-center">
                <div
                  className="w-3 h-2"
                  style={{
                    borderLeft: "6px solid transparent",
                    borderRight: "6px solid transparent",
                    borderTop: `6px solid ${pin.color}40`,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* "OKFoto.es" badge */}
      <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold text-white/80 border border-white/10">
        okfoto.es
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────
export default function Home() {
  const { photos, isPremium, canAddPhoto, usedPhotos, addPhoto, deletePhoto } =
    usePhotosContext();
  const navigate = useNavigate();

  // Hero entrance animation
  const [heroVisible, setHeroVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  // Onboarding: show only on first visit and when no photos yet
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return !localStorage.getItem(ONBOARDING_KEY); } catch { return true; }
  });

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    try { localStorage.setItem(ONBOARDING_KEY, "1"); } catch { /* ignore */ }
  };

  const handleImage = (name: string, dataUrl: string) => {
    // Auto-dismiss onboarding when first photo is uploaded
    if (photos.length === 0) dismissOnboarding();
    if (!canAddPhoto) {
      toast.error("Has alcanzado el límite de 3 fotos gratuitas.");
      navigate("/upgrade");
      return;
    }
    const photo = addPhoto(name, dataUrl);
    if (photo) {
      toast.success("¡Foto cargada! Ahora añade tus pines.");
      navigate(`/editor/${photo.id}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4">

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: copy + uploader */}
          <div className="space-y-6 order-2 lg:order-1">
            {/* Badge */}
            <div
              style={{
                transition: "opacity 400ms ease, transform 400ms ease",
                transitionDelay: "0ms",
                opacity: heroVisible ? 1 : 0,
                transform: heroVisible ? "translateY(0)" : "translateY(18px)",
              }}
            >
              <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary rounded-full px-4 py-1.5 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5" />
                Etiquetado de productos para fotos
              </div>
            </div>

            {/* Headline */}
            <div
              style={{
                transition: "opacity 420ms ease, transform 420ms ease",
                transitionDelay: "80ms",
                opacity: heroVisible ? 1 : 0,
                transform: heroVisible ? "translateY(0)" : "translateY(20px)",
              }}
            >
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.2rem] text-foreground leading-[1.12] tracking-tight">
                Tus fotos,<br />
                <span className="text-primary">convertidas en</span><br />
                catálogos vivos
              </h1>
              <p className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-md">
                Sube una foto, coloca pines sobre tus productos con precio y enlace, y descárgala lista para vender — como imagen o como web interactiva.
              </p>
            </div>

            {/* Proof points */}
            <ul
              className="space-y-2"
              style={{
                transition: "opacity 420ms ease, transform 420ms ease",
                transitionDelay: "180ms",
                opacity: heroVisible ? 1 : 0,
                transform: heroVisible ? "translateY(0)" : "translateY(20px)",
              }}
            >
              {[
                "3 fotos gratis, sin registro",
                "Pines con título, precio y enlace directo",
                "Descarga PNG o HTML interactivo",
                "Todo funciona en tu navegador",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            {/* CTA buttons (when no photos yet) */}
            {photos.length === 0 && (
              <div
                className="flex flex-wrap gap-3"
                style={{
                  transition: "opacity 420ms ease, transform 420ms ease",
                  transitionDelay: "280ms",
                  opacity: heroVisible ? 1 : 0,
                  transform: heroVisible ? "translateY(0)" : "translateY(20px)",
                }}
              >
                <button
                  onClick={() =>
                    document.getElementById("uploader")?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                >
                  Empezar gratis
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate("/upgrade")}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-foreground font-semibold text-sm hover:bg-secondary/60 transition-colors"
                >
                  <Crown className="w-4 h-4 text-primary" />
                  Ver plan PRO — {SUBSCRIPTION_PRICE}€ único
                </button>
              </div>
            )}

            {/* Photo count badge (when has photos) */}
            {photos.length > 0 && !isPremium && (
              <div
                className="inline-flex items-center gap-2 bg-secondary/60 border border-border rounded-full px-4 py-2 text-xs text-muted-foreground"
                style={{
                  transition: "opacity 420ms ease, transform 420ms ease",
                  transitionDelay: "280ms",
                  opacity: heroVisible ? 1 : 0,
                  transform: heroVisible ? "translateY(0)" : "translateY(20px)",
                }}
              >
                <span className="font-semibold text-foreground">{usedPhotos}</span>
                /{FREE_PHOTO_LIMIT} fotos gratuitas usadas
              </div>
            )}
          </div>

          {/* Right: photo mockup — enters from the right */}
          <div
            className="order-1 lg:order-2"
            style={{
              transition: "opacity 500ms ease, transform 500ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              transitionDelay: "100ms",
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? "translateX(0)" : "translateX(32px)",
            }}
          >
            <HeroPinMockup />
          </div>
        </div>
      </section>

      {/* ── ONBOARDING BANNER ────────────────────────────────── */}
      {showOnboarding && photos.length === 0 && (
        <OnboardingBanner onDismiss={dismissOnboarding} />
      )}

      {/* ── UPLOADER ────────────────────────────────────────── */}
      <section id="uploader" className="pb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-foreground">
            {photos.length > 0 ? "Subir nueva foto" : "Sube tu primera foto"}
          </h2>
          {!isPremium && photos.length > 0 && (
            <span className="text-xs text-muted-foreground bg-secondary/50 border border-border rounded-full px-3 py-1">
              {usedPhotos}/{FREE_PHOTO_LIMIT} fotos gratuitas
            </span>
          )}
          {isPremium && (
            <div className="flex items-center gap-1.5 text-xs text-primary font-semibold">
              <Crown className="w-3.5 h-3.5" />
              PRO — fotos ilimitadas
            </div>
          )}
        </div>

        <ImageUploader
          onImage={handleImage}
          disabled={!canAddPhoto}
          disabledMessage={`Has usado tus ${FREE_PHOTO_LIMIT} fotos gratuitas. Activa el plan PRO por ${SUBSCRIPTION_PRICE}€ (pago único) para subir fotos ilimitadas.`}
        />

        {!canAddPhoto && (
          <div className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-primary shrink-0" />
              <p className="text-sm text-foreground">
                <strong>Límite alcanzado.</strong> Activa el plan PRO por solo {SUBSCRIPTION_PRICE}€ (pago único) con Bizum y sube fotos ilimitadas.
              </p>
            </div>
            <button
              onClick={() => navigate("/upgrade")}
              className="shrink-0 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Activar PRO
            </button>
          </div>
        )}
      </section>

      {/* ── GALLERY ─────────────────────────────────────────── */}
      {photos.length > 0 && (
        <section className="pb-12">
          <PhotoGallery photos={photos} onDelete={deletePhoto} />
        </section>
      )}

      {/* ── FEATURES GRID ───────────────────────────────────── */}
      <section className="py-12 border-t border-border">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-3xl text-foreground mb-2">
            Todo lo que necesitas para vender más
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            OKFoto.es convierte cualquier foto en una herramienta de venta, directamente desde el navegador.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group bg-card border border-border rounded-2xl p-5 space-y-3 hover:border-[var(--feat-color)] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
              style={{ "--feat-color": `${f.color}55` } as React.CSSProperties}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${f.color}18` }}
              >
                <f.icon className="w-4.5 h-4.5" style={{ color: f.color, width: 18, height: 18 }} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── STATS BAR ───────────────────────────────────────── */}
      <section className="py-10 border-t border-border">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { value: "100%", label: "Privado — fotos en tu navegador" },
            { value: "10€", label: "Pago único · PRO de por vida" },
            { value: "PNG + HTML", label: "Dos formatos de descarga" },
            { value: "∞ pines", label: "Por foto en plan PRO" },
          ].map((s) => (
            <div key={s.label} className="space-y-1">
              <p className="font-display font-extrabold text-2xl text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground leading-tight">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── BOTTOM CTA ──────────────────────────────────────── */}
      <section className="py-12 border-t border-border">
        <div className="relative rounded-3xl overflow-hidden bg-card border border-border p-8 sm:p-12 text-center">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-blue-500/5 pointer-events-none" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">
              <Crown className="w-3.5 h-3.5" />
              Plan PRO — {SUBSCRIPTION_PRICE}€ pago único
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-3">
              ¿Necesitas más de 3 fotos?
            </h2>
            <p className="text-muted-foreground text-base max-w-md mx-auto mb-6">
              Activa el plan PRO por {SUBSCRIPTION_PRICE}€ (pago único) vía Bizum y sube fotos ilimitadas con descarga HTML interactiva incluida. Sin mensualidades.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => navigate("/upgrade")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                <Zap className="w-4 h-4" />
                Activar PRO ahora
              </button>
              <button
                onClick={() => document.getElementById("uploader")?.scrollIntoView({ behavior: "smooth" })}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-border text-foreground font-semibold text-sm hover:bg-secondary/60 transition-colors"
              >
                Usar gratis
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
