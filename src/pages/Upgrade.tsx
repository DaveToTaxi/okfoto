import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  Crown, Infinity, Download, ImageIcon, ShieldCheck, RefreshCw,
  ChevronDown, Star, CheckCircle2, Smartphone, Copy, Mail, KeyRound, ArrowRight,
} from "lucide-react";
import { usePhotosContext } from "@/context/PhotosContext";
import { SUBSCRIPTION_PRICE, BIZUM_PHONE } from "@/constants";
import { cn } from "@/lib/utils";
import { FunctionsHttpError } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ── Testimonials ─────────────────────────────────────────────
const testimonials = [
  {
    initials: "ML", name: "María López", role: "Fotógrafa de moda", color: "#F59E0B",
    text: "Llevo 3 meses usando OKFoto PRO y mis clientes adoran poder pinchar directamente en los productos. Recuperé el coste en el primer día.",
    stars: 5,
  },
  {
    initials: "CR", name: "Carlos Ramos", role: "Tienda de decoración online", color: "#3B82F6",
    text: "Subía catálogos estáticos y nadie compraba. Con la imagen interactiva HTML mis conversiones subieron un 40%. Por solo 10€ es una locura.",
    stars: 5,
  },
  {
    initials: "AS", name: "Ana Sánchez", role: "Content creator", color: "#10B981",
    text: "Super fácil de usar. En 5 minutos tenía la foto lista con todos los pines de outfit. El enlace directo a las tiendas marca la diferencia.",
    stars: 5,
  },
];

// ── FAQ ───────────────────────────────────────────────────────
const faqs = [
  {
    q: "¿Cómo funciona el pago por Bizum?",
    a: `Envías ${SUBSCRIPTION_PRICE}€ por Bizum al número ${BIZUM_PHONE} escribiendo tu dirección de email como concepto del pago. Introduces tu email en el formulario y en breve recibes un código de activación en tu correo.`,
  },
  {
    q: "¿Cuánto tarda en activarse?",
    a: "Verificamos tu pago y enviamos el código por email en pocas horas. Una vez tengas el código, el PRO se activa al instante.",
  },
  {
    q: "¿Es un pago único o mensual?",
    a: `Es un pago único de ${SUBSCRIPTION_PRICE}€. Una vez pagado, el acceso PRO no caduca. Sin suscripciones ni cargos recurrentes.`,
  },
  {
    q: "¿Necesito renovar cada mes?",
    a: "No. Con el pago único de 10€ tienes acceso PRO de por vida. No hay mensualidades ni permanencia.",
  },
  {
    q: "¿Es seguro el pago por Bizum?",
    a: "Bizum es la pasarela de pagos inmediatos entre particulares más usada en España, respaldada por los principales bancos nacionales.",
  },
  {
    q: "¿Qué es la Imagen Interactiva?",
    a: "Es un archivo HTML descargable con tu foto y pines como elementos web reales. Los visitantes ven el producto, precio y acceden directamente a la tienda.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-colors">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left bg-card hover:bg-secondary/40 transition-colors"
      >
        <span className="text-sm font-semibold text-foreground">{q}</span>
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-5 pb-4 pt-1 bg-secondary/20">
          <p className="text-sm text-muted-foreground leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

function StarRow({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

// ── Steps enum ───────────────────────────────────────────────
type Step = "pay" | "submitted" | "code";

export default function Upgrade() {
  const { isPremium, activatePremium } = usePhotosContext();
  const navigate = useNavigate();

  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<Step>("pay");

  // Step 1 — submit email
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  // Email suggestions from localStorage
  const SAVED_EMAILS_KEY = "okfoto_used_emails";
  const getSavedEmails = (): string[] => {
    try { return JSON.parse(localStorage.getItem(SAVED_EMAILS_KEY) ?? "[]"); } catch { return []; }
  };
  const saveEmail = (e: string) => {
    try {
      const list = getSavedEmails();
      if (!list.includes(e)) localStorage.setItem(SAVED_EMAILS_KEY, JSON.stringify([e, ...list].slice(0, 10)));
    } catch { /* ignore */ }
  };
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const emailRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!emailRef.current?.contains(e.target as Node) && !suggestionsRef.current?.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    setEmailError("");
    setActiveSuggestion(-1);
    const all = getSavedEmails();
    const filtered = val.trim()
      ? all.filter((e) => e.toLowerCase().includes(val.toLowerCase()))
      : all;
    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
  };

  const selectSuggestion = (e: string) => {
    setEmail(e);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    emailRef.current?.focus();
  };

  const handleEmailKeyDown = (evt: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) {
      if (evt.key === "Enter") handleSubmitPayment();
      return;
    }
    if (evt.key === "ArrowDown") {
      evt.preventDefault();
      setActiveSuggestion((p) => Math.min(p + 1, suggestions.length - 1));
    } else if (evt.key === "ArrowUp") {
      evt.preventDefault();
      setActiveSuggestion((p) => Math.max(p - 1, -1));
    } else if (evt.key === "Enter") {
      evt.preventDefault();
      if (activeSuggestion >= 0) selectSuggestion(suggestions[activeSuggestion]);
      else { setShowSuggestions(false); handleSubmitPayment(); }
    } else if (evt.key === "Escape") {
      setShowSuggestions(false);
    }
  };
  const [submitting, setSubmitting] = useState(false);

  // Step 2 — enter code
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [validating, setValidating] = useState(false);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(BIZUM_PHONE).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // ── Step 1: submit payment notification ──────────────────
  const handleSubmitPayment = async () => {
    if (!email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
      setEmailError("Introduce un email válido para recibir tu código.");
      return;
    }
    setEmailError("");
    setSubmitting(true);

    const { data, error } = await supabase.functions.invoke("submit-payment-request", {
      body: { email: email.trim().toLowerCase() },
    });

    let errorMsg = "";
    if (error) {
      if (error instanceof FunctionsHttpError) {
        try {
          const text = await error.context?.text();
          const parsed = JSON.parse(text ?? "");
          errorMsg = parsed.error ?? text ?? error.message;
        } catch {
          errorMsg = error.message;
        }
      } else {
        errorMsg = error.message;
      }
    }

    setSubmitting(false);

    if (errorMsg) {
      if (errorMsg.includes("activa")) {
        toast.info("Este email ya tiene una solicitud enviada. Revisa tu correo o introduce el código directamente.");
        saveEmail(email.trim().toLowerCase());
        setStep("submitted");
      } else {
        toast.error(errorMsg);
      }
      return;
    }

    saveEmail(email.trim().toLowerCase());
    toast.success("¡Solicitud enviada! Recibirás el código en tu correo.");
    setStep("submitted");
    console.log("Payment request submitted:", data);
  };

  // ── Step 2: validate activation code ─────────────────────
  const handleValidateCode = async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setCodeError("Introduce el código que recibiste en tu email.");
      return;
    }
    setCodeError("");
    setValidating(true);

    const { data, error } = await supabase.functions.invoke("validate-code", {
      body: { code: trimmed },
    });

    let errorMsg = "";
    if (error) {
      if (error instanceof FunctionsHttpError) {
        try {
          const text = await error.context?.text();
          const parsed = JSON.parse(text ?? "");
          errorMsg = parsed.error ?? text ?? error.message;
        } catch {
          errorMsg = error.message;
        }
      } else {
        errorMsg = error.message;
      }
    }

    setValidating(false);

    if (errorMsg || !data?.success) {
      setCodeError(errorMsg || "Código inválido o ya utilizado.");
      return;
    }

    // Pago único — acceso de por vida (fecha muy lejana)
    const lifelongDate = new Date();
    lifelongDate.setFullYear(lifelongDate.getFullYear() + 99);
    activatePremium(email.trim().toLowerCase(), lifelongDate.toISOString());
    toast.success("¡PRO activado! Disfruta de todas las funciones sin límite.");
    navigate("/");
  };

  // ── Already PRO ──────────────────────────────────────────
  if (isPremium) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mx-auto mb-4">
          <Crown className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-display font-700 text-3xl text-foreground mb-2">¡Ya tienes PRO!</h1>
        <p className="text-muted-foreground mb-8 text-sm">Disfruta de todas las funciones sin límite.</p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
        >
          Ir a mis fotos
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-14">

      {/* Hero */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-5">
          <Crown className="w-4 h-4" />
          Acceso PRO
        </div>
        <h1 className="font-display font-800 text-4xl sm:text-5xl text-foreground mb-4 leading-tight">
          Fotos que venden,<br />
          <span className="text-primary">sin límites</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-6">
          Pago único de 10€. Etiqueta productos ilimitados, descarga imágenes interactivas y convierte cada foto en un catálogo con hipervínculos. Sin mensualidades, sin permanencia.
        </p>
        <div className="inline-flex items-end gap-2 bg-card border border-primary/25 rounded-2xl px-8 py-5 shadow-xl shadow-primary/10">
          <span className="font-display font-800 text-6xl text-primary leading-none">{SUBSCRIPTION_PRICE}€</span>
          <div className="pb-1">
            <p className="text-muted-foreground text-sm font-medium">pago único</p>
            <p className="text-xs text-muted-foreground/70">Bizum · Acceso de por vida</p>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div>
        <h2 className="font-display font-700 text-xl text-foreground text-center mb-2">Lo que dicen nuestros usuarios</h2>
        <p className="text-sm text-muted-foreground text-center mb-6">Fotógrafos y tiendas online que ya usan OKFoto PRO</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3 shadow-sm hover:border-primary/30 transition-colors">
              <StarRow count={t.stars} />
              <p className="text-sm text-muted-foreground leading-relaxed flex-1">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-1 border-t border-border mt-auto">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ background: `${t.color}20`, border: `2px solid ${t.color}40`, color: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Payment card ── */}
      <div id="pago">
        <h2 className="font-display font-700 text-xl text-foreground text-center mb-6">
          Activa tu acceso PRO
        </h2>

        {/* Progress steps indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {(["pay", "submitted", "code"] as Step[]).map((s, i) => {
            const labels = ["1. Paga", "2. Confirmado", "3. Activa"];
            const idx = ["pay", "submitted", "code"].indexOf(step);
            const isActive = s === step;
            const isDone = i < idx;
            return (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all",
                  isActive ? "bg-primary text-primary-foreground" :
                  isDone ? "bg-primary/20 text-primary" :
                  "bg-secondary text-muted-foreground"
                )}>
                  {isDone ? <CheckCircle2 className="w-3 h-3" /> : null}
                  {labels[i]}
                </div>
                {i < 2 && <ArrowRight className="w-3 h-3 text-muted-foreground/40" />}
              </div>
            );
          })}
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-lg">
          {/* Header */}
          <div className="flex items-center gap-3 bg-secondary/50 border-b border-border px-6 py-4">
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Pago seguro por Bizum</p>
              <p className="text-xs text-muted-foreground">Sin datos bancarios · Solo móvil</p>
            </div>
          </div>

          <div className="p-6 space-y-5">

            {/* ── STEP 1: Pay ── */}
            {step === "pay" && (
              <>
                {/* Bizum details */}
                <div className="bg-secondary/40 border border-border rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Número Bizum</p>
                      <p className="text-3xl font-bold text-foreground tracking-widest">{BIZUM_PHONE}</p>
                    </div>
                    <button
                      onClick={handleCopyPhone}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary text-xs font-semibold transition-colors"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Importe</p>
                      <p className="text-2xl font-bold text-primary">{SUBSCRIPTION_PRICE}€</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Tipo de pago</p>
                      <p className="text-sm font-semibold text-foreground">Pago único</p>
                    </div>
                  </div>
                  <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Concepto <span className="text-destructive">*obligatorio</span></p>
                    <p className="text-base font-bold text-primary tracking-wide">Escríbenos tu E-mail</p>
                    <p className="text-xs text-muted-foreground mt-1">Pon tu email en el concepto del Bizum</p>
                  </div>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 border-t border-border" />
                  <p className="text-xs text-muted-foreground shrink-0">Después de pagar</p>
                  <div className="flex-1 border-t border-border" />
                </div>

                {/* Email input */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Mail className="w-4 h-4 text-primary" />
                    Tu email para recibir el código de activación
                  </label>
                  <div className="relative">
                    <input
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      onFocus={() => {
                        const all = getSavedEmails();
                        const filtered = email.trim()
                          ? all.filter((e) => e.toLowerCase().includes(email.toLowerCase()))
                          : all;
                        if (filtered.length > 0) { setSuggestions(filtered); setShowSuggestions(true); }
                      }}
                      placeholder="tu@email.com"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                      onKeyDown={handleEmailKeyDown}
                      autoComplete="off"
                    />
                    {showSuggestions && suggestions.length > 0 && (
                      <ul
                        ref={suggestionsRef}
                        className="absolute z-30 left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-xl overflow-hidden"
                      >
                        {suggestions.map((s, i) => (
                          <li key={s}>
                            <button
                              type="button"
                              onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s); }}
                              className={cn(
                                "w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors",
                                i === activeSuggestion
                                  ? "bg-primary/15 text-primary"
                                  : "text-foreground hover:bg-secondary/60"
                              )}
                            >
                              <Mail className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                              {s}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {emailError && <p className="text-xs text-destructive">{emailError}</p>}
                  <p className="text-xs text-muted-foreground">
                    Te enviaremos un código de activación una vez verifiquemos tu pago.
                  </p>
                </div>

                <button
                  onClick={handleSubmitPayment}
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25 disabled:opacity-60"
                >
                  {submitting ? (
                    <><RefreshCw className="w-5 h-5 animate-spin" /> Enviando solicitud…</>
                  ) : (
                    <><Crown className="w-5 h-5" /> Ya he realizado el pago — Notificar</>
                  )}
                </button>

                {/* Ya tengo código */}
                <button
                  onClick={() => setStep("code")}
                  className="w-full text-xs text-muted-foreground hover:text-primary transition-colors py-1"
                >
                  ¿Ya tienes un código? Introdúcelo directamente →
                </button>
              </>
            )}

            {/* ── STEP 2: Submitted ── */}
            {step === "submitted" && (
              <div className="text-center py-6 space-y-5">
                <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mx-auto">
                  <Mail className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground mb-1">¡Solicitud recibida!</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                    Hemos recibido tu notificación de pago. En cuanto verifiquemos tu Bizum, te enviamos el <strong className="text-foreground">código de activación</strong> a <strong className="text-primary">{email || "tu email"}</strong>.
                  </p>
                </div>
                <div className="bg-secondary/40 border border-border rounded-xl px-5 py-4 text-left space-y-2 max-w-sm mx-auto">
                  <p className="text-xs font-semibold text-foreground">¿Cuánto tarda?</p>
                  <p className="text-xs text-muted-foreground">Habitualmente en pocas horas. Revisa también la carpeta de <span className="text-foreground">spam</span>.</p>
                </div>
                <button
                  onClick={() => setStep("code")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Ya tengo mi código
                </button>
                <button
                  onClick={() => setStep("pay")}
                  className="block w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Volver
                </button>
              </div>
            )}

            {/* ── STEP 3: Enter code ── */}
            {step === "code" && (
              <div className="space-y-4">
                <div className="text-center pb-2">
                  <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center mx-auto mb-3">
                    <KeyRound className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-base text-foreground mb-1">Introduce tu código PRO</h3>
                  <p className="text-xs text-muted-foreground">El código que recibiste en tu correo electrónico</p>
                </div>

                {/* Email (if not set yet) */}
                {!email && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Tu email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Código de activación</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError(""); }}
                    placeholder="ABCD-EFGH"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-base font-mono font-bold tracking-widest text-center placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                    onKeyDown={(e) => e.key === "Enter" && handleValidateCode()}
                  />
                  {codeError && <p className="text-xs text-destructive">{codeError}</p>}
                </div>

                <button
                  onClick={handleValidateCode}
                  disabled={validating}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25 disabled:opacity-60"
                >
                  {validating ? (
                    <><RefreshCw className="w-5 h-5 animate-spin" /> Validando…</>
                  ) : (
                    <><Crown className="w-5 h-5" /> Activar PRO</>
                  )}
                </button>

                <button
                  onClick={() => setStep("pay")}
                  className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  ← Volver
                </button>
              </div>
            )}

            {/* Features grid */}
            {step === "pay" && (
              <div className="bg-secondary/30 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {["Fotos ilimitadas", "HTML interactivo incluido", "Descarga PNG ilimitada", "Sin permanencia", "Sin contrato", "Soporte incluido"].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" /> {f}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div>
        <h2 className="font-display font-700 text-xl text-foreground text-center mb-2">Preguntas frecuentes</h2>
        <p className="text-sm text-muted-foreground text-center mb-6">Todo lo que necesitas saber sobre el acceso PRO</p>
        <div className="space-y-2">
          {faqs.map((faq) => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
        </div>
      </div>

      {/* Trust bar */}
      <div className="flex flex-wrap items-center justify-center gap-6 py-4 border-t border-border">
        {[
          { icon: Smartphone, label: "Pago por Bizum" },
          { icon: ShieldCheck, label: "Sin datos bancarios" },
          { icon: RefreshCw, label: "Sin mensualidades" },
          { icon: Infinity, label: "Fotos ilimitadas" },
          { icon: ImageIcon, label: "HTML interactivo incluido" },
          { icon: Download, label: "Descarga PNG ilimitada" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Icon className="w-3.5 h-3.5 text-primary shrink-0" /> {label}
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Al activar el PRO, aceptas los{" "}
        <a href="/terminos" className="text-primary hover:underline">Términos y Condiciones</a>{" "}
        y la{" "}
        <a href="/privacidad" className="text-primary hover:underline">Política de Privacidad</a>.
      </p>
    </div>
  );
}
