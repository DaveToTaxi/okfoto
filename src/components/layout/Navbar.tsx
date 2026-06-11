
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Crown, Images, Menu, X, Globe, AlertTriangle } from "lucide-react";
import { usePhotosContext } from "@/context/PhotosContext";
import { FREE_PHOTO_LIMIT } from "@/constants";
import { cn } from "@/lib/utils";

const RENEWAL_BANNER_KEY = "okfoto_renewal_banner_dismissed";

function getRenewalDismissedUntil(): number {
  try {
    return parseInt(localStorage.getItem(RENEWAL_BANNER_KEY) ?? "0", 10);
  } catch {
    return 0;
  }
}

function setRenewalDismissed() {
  try {
    // Snooze for 1 day so it reappears if user doesn't renew
    localStorage.setItem(RENEWAL_BANNER_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
  } catch { /* ignore */ }
}

function RenewalBanner({ daysLeft, onDismiss }: { daysLeft: number; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const dismiss = () => {
    setVisible(false);
    setRenewalDismissed();
    setTimeout(onDismiss, 300);
  };

  const urgentColor = daysLeft <= 2 ? "#EF4444" : "#F59E0B";

  return (
    <div
      className="overflow-hidden transition-all duration-300 ease-out"
      style={{
        maxHeight: visible ? 80 : 0,
        opacity: visible ? 1 : 0,
      }}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
        style={{ background: `${urgentColor}15`, borderBottom: `1px solid ${urgentColor}30` }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: urgentColor }} />
          <p className="text-foreground text-xs sm:text-sm font-medium truncate">
            {daysLeft === 0
              ? <>Tu acceso PRO <strong>caduca hoy</strong>. <span className="hidden sm:inline">Obtén un nuevo código para seguir disfrutando.</span></>
              : <>Tu acceso PRO caduca en <strong style={{ color: urgentColor }}>{daysLeft} {daysLeft === 1 ? "día" : "días"}</strong>. <span className="hidden sm:inline">Activa un nuevo código para continuar.</span></>}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/upgrade"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: urgentColor }}
          >
            <Crown className="w-3 h-3" />
            Activar nuevo código
          </Link>
          <button
            onClick={dismiss}
            className="w-6 h-6 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
            title="Cerrar (se volverá a mostrar mañana)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
  }
}

function OKFotoLogo({ className }: { className?: string }) {
  return ( // Added return statement here
    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Camera body */}
      <rect x="3" y="11" width="30" height="20" rx="4" fill="white" fillOpacity="0.95" />
      {/* Viewfinder bump */}
      <path d="M13 11V8.5C13 7.67 13.67 7 14.5 7h7c.83 0 1.5.67 1.5 1.5V11H13z" fill="white" fillOpacity="0.9" />
      {/* Aperture blades */}
      <circle cx="18" cy="21" r="6.5" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
      <circle cx="18" cy="21" r="4" fill="none" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="2.5 2" />
      {/* Lens center dot */}
      <circle cx="18" cy="21" r="1.5" fill="#F59E0B" />
      {/* Focus bracket top-left */}
      <path d="M7 15h2.5M7 15v2.5" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
      {/* Focus bracket top-right */}
      <path d="M29 15h-2.5M29 15v2.5" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
      {/* Shutter button */}
      <circle cx="28" cy="16" r="1.8" fill="#F59E0B" fillOpacity="0.8" />
      {/* OK check mark */}
      <path d="M13.5 21l2.5 2.5L20.5 18" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navbar() {
  const { isPremium, usedPhotos, subscriptionEnd } = usePhotosContext();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Compute days left until PRO expires
  const daysLeft = (() => {
    if (!isPremium || !subscriptionEnd) return null;
    const end = new Date(subscriptionEnd);
    if (isNaN(end.getTime())) return null;
    const diff = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff <= 5 ? Math.max(0, diff) : null;
  })();

  const [showRenewal, setShowRenewal] = useState(() => {
    if (daysLeft === null) return false;
    return getRenewalDismissedUntil() < Date.now();
  });

  // Re-evaluate if daysLeft changes (e.g. on mount after localStorage load)
  useEffect(() => {
    if (daysLeft !== null && getRenewalDismissedUntil() < Date.now()) {
      setShowRenewal(true);
    } else {
      setShowRenewal(false);
    }
  }, [daysLeft]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      {showRenewal && daysLeft !== null && (
        <RenewalBanner daysLeft={daysLeft} onDismiss={() => setShowRenewal(false)} />
      )}
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/40 overflow-hidden transition-all duration-200 group-hover:shadow-primary/60 group-hover:rotate-3">
            <OKFotoLogo className="w-7 h-7" />
          </div>
          <span className="font-display font-800 text-xl tracking-tight">
            <span className="text-primary">OK</span>
            <span className="text-foreground">Foto</span>
            <span className="text-muted-foreground text-sm font-sans font-normal">.es</span>
          </span>
        </Link>

        {/* Desktop Nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link
            to="/"
            className={cn(
              "text-muted-foreground hover:text-foreground transition-colors",
              location.pathname === "/" && "text-foreground font-medium"
            )}
          >
            Mis fotos
          </Link>
          {!isPremium && (
            <Link
              to="/upgrade"
              className={cn(
                "flex items-center gap-1.5 text-primary hover:text-primary/80 font-medium transition-colors",
                location.pathname === "/upgrade" && "text-primary/80"
              )}
            >
              <Crown className="w-4 h-4" />
              Activar Pro
            </Link>
          )}
        </nav>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {isPremium ? (
            <span className="hidden sm:flex items-center gap-1.5 text-xs bg-primary/15 text-primary border border-primary/30 rounded-full px-3 py-1 font-medium">
              <Crown className="w-3 h-3" />
              PRO activo
            </span>
          ) : (
            <span className="hidden sm:flex items-center gap-1.5 text-xs bg-secondary text-muted-foreground border border-border rounded-full px-3 py-1">
              <Images className="w-3 h-3" />
              {usedPhotos}/{FREE_PHOTO_LIMIT} fotos gratis
            </span>
          )}

          {/* Google Translate */}
          <div id="google_translate_element" className="hidden md:flex items-center" />

          {/* Mobile hamburger */}
          <button
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center border border-border bg-secondary/50 hover:bg-secondary transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menú"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md px-4 py-3 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors",
              location.pathname === "/" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            )}
          >
            <Images className="w-4 h-4" />
            Mis fotos
          </Link>
          {!isPremium && (
            <Link
              to="/upgrade"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                location.pathname === "/upgrade" ? "bg-primary/20 text-primary" : "text-primary hover:bg-primary/10"
              )}
            >
              <Crown className="w-4 h-4" />
              Activar Pro – 10€ único
            </Link>
          )}
          <div className="px-3 py-2 text-xs text-muted-foreground">
            {isPremium ? (
              <span className="flex items-center gap-1.5 text-primary font-medium"><Crown className="w-3 h-3" />PRO activo</span>
            ) : (
              <>{usedPhotos}/{FREE_PHOTO_LIMIT} fotos gratuitas usadas</>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
