import { useState, useEffect } from "react";
import { toast } from "sonner";
import { createClient } from "@supabase/supabase-js";
import { FunctionsHttpError } from "@supabase/supabase-js";
import {
  KeyRound, Plus, Copy, Check, Lock, RefreshCw,
  Clock, CheckCircle2, Users, Mail, ChevronDown, AtSign,
} from "lucide-react";
import { cn } from "@/lib/utils";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface GeneratedCode {
  code: string;
  note: string;
  ts: string;
}

interface PaymentRequest {
  id: string;
  email: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  approved_at: string | null;
  notes: string | null;
  _emailSent?: boolean;
}

type Tab = "requests" | "emails" | "codes";

export default function Admin() {
  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("requests");

  // ── Payment requests ────────────────────────────────────
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  // ── Emails list ─────────────────────────────────────────
  const [emailFilter, setEmailFilter] = useState<"all" | "pending" | "approved">("all");
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  // ── Code generation ──────────────────────────────────────
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [codes, setCodes] = useState<GeneratedCode[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secret.trim()) return;
    setAuthed(true);
  };

  // Load payment requests when tab changes or after login
  useEffect(() => {
    if (authed && activeTab === "requests") {
      loadRequests();
    }
  }, [authed, activeTab]);

  const loadRequests = async () => {
    setLoadingRequests(true);

    const { data, error } = await supabase.functions.invoke("list-payment-requests", {
      body: {},
      headers: { Authorization: `Bearer ${secret}` },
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

    setLoadingRequests(false);

    if (errorMsg) {
      toast.error(errorMsg || "Error al cargar solicitudes");
      return;
    }

    setRequests(data?.requests ?? []);
  };

  const approveRequest = async (requestId: string, email: string) => {
    setApprovingId(requestId);

    const { data, error } = await supabase.functions.invoke("approve-payment", {
      body: { requestId },
      headers: { Authorization: `Bearer ${secret}` },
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

    setApprovingId(null);

    if (errorMsg) {
      toast.error(errorMsg);
      return;
    }

    const code = data?.code;
    const emailSent = data?.emailSent;
    const emailError = data?.emailError;

    if (!emailSent) {
      // Email couldn't be sent — show code prominently for manual delivery
      toast.error(
        `⚠️ Email NO enviado (${emailError?.includes('testing') ? 'dominio Resend no verificado' : emailError}). Código generado: ${code} — pásaselo manualmente.`,
        { duration: 15000 }
      );
    } else {
      toast.success(`✅ Código enviado a ${email}: ${code}`);
    }

    // Update local state
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: "approved", approved_at: new Date().toISOString(), notes: code, _emailSent: emailSent } as PaymentRequest
          : r
      )
    );
  };

  const generateCode = async () => {
    setLoading(true);

    const { data, error } = await supabase.functions.invoke("generate-code", {
      body: { note: note.trim() },
      headers: { Authorization: `Bearer ${secret}` },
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

    if (errorMsg) {
      toast.error(errorMsg || "Error al generar código");
      setLoading(false);
      return;
    }

    const newCode: GeneratedCode = {
      code: data.code,
      note: note.trim(),
      ts: new Date().toLocaleString("es-ES"),
    };
    setCodes((prev) => [newCode, ...prev]);
    setNote("");
    toast.success(`Código generado: ${data.code}`);
    setLoading(false);
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const copyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const filteredEmails = requests.filter((r) =>
    emailFilter === "all" ? true : r.status === emailFilter
  );

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  // ── Login screen ───────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-700 text-xl text-foreground">Panel de Admin</span>
          </div>
          <form onSubmit={handleLogin} className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-2xl">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Contraseña de administrador
              </label>
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              Acceder
            </button>
          </form>
          <p className="text-center text-xs text-muted-foreground mt-4">
            Acceso restringido — solo para el administrador de OKFoto
          </p>
        </div>
      </div>
    );
  }

  // ── Dashboard ──────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <KeyRound className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="font-display font-700 text-lg text-foreground leading-none">Panel de Admin</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Gestión de pagos y códigos de activación</p>
          </div>
        </div>
        <span className="text-xs bg-primary/15 text-primary px-3 py-1 rounded-full font-semibold border border-primary/20">
          Admin
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-secondary/50 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("requests")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all",
            activeTab === "requests"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Users className="w-4 h-4" />
          Solicitudes
          {pendingCount > 0 && (
            <span className="bg-destructive text-destructive-foreground text-xs px-1.5 py-0.5 rounded-full leading-none font-bold min-w-[18px] text-center">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("emails")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all",
            activeTab === "emails"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <AtSign className="w-4 h-4" />
          Emails
          {requests.length > 0 && (
            <span className="bg-primary/20 text-primary text-xs px-1.5 py-0.5 rounded-full leading-none font-bold min-w-[18px] text-center">
              {requests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("codes")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all",
            activeTab === "codes"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <KeyRound className="w-4 h-4" />
          Códigos
        </button>
      </div>

      {/* ── TAB: Payment requests ── */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Solicitudes de pago Bizum
              {pendingCount > 0 && (
                <span className="ml-2 text-xs text-destructive font-normal">({pendingCount} pendientes)</span>
              )}
            </h2>
            <button
              onClick={loadRequests}
              disabled={loadingRequests}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg hover:bg-secondary"
            >
              <RefreshCw className={cn("w-3 h-3", loadingRequests && "animate-spin")} />
              Actualizar
            </button>
          </div>

          {loadingRequests ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              <span className="text-sm">Cargando solicitudes…</span>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No hay solicitudes de pago aún.</p>
              <p className="text-xs mt-1 opacity-70">Aparecerán aquí cuando usuarios notifiquen su Bizum.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className={cn(
                    "bg-card border rounded-xl px-4 py-4 transition-colors",
                    req.status === "pending"
                      ? "border-amber-500/30 bg-amber-500/5"
                      : req.status === "approved"
                      ? "border-emerald-500/20 bg-emerald-500/5"
                      : "border-border"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {req.status === "pending" ? (
                          <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-400/25">
                            <Clock className="w-3 h-3" /> Pendiente
                          </span>
                        ) : req.status === "approved" ? (
                          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-400/15 px-2 py-0.5 rounded-full border border-emerald-400/25">
                            <CheckCircle2 className="w-3 h-3" /> Aprobado
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                            Rechazado
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-foreground truncate">{req.email}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(req.created_at).toLocaleString("es-ES")}
                      </p>
                      {req.status === "approved" && req.notes && (
                        <>
                          <div className="flex items-center gap-2 mt-1.5">
                            <p className="text-xs font-mono font-bold text-primary tracking-widest bg-primary/10 px-2 py-1 rounded-lg border border-primary/20">
                              {req.notes}
                            </p>
                            <button
                              onClick={() => copyCode(req.notes!)}
                              className="text-xs text-muted-foreground hover:text-primary transition-colors"
                              title="Copiar código"
                            >
                              {copiedCode === req.notes ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                          {req._emailSent === false && (
                            <p className="text-xs text-amber-400 mt-1">
                              ⚠️ Email no enviado — pásale el código manualmente
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {req.status === "pending" && (
                      <button
                        onClick={() => approveRequest(req.id, req.email)}
                        disabled={approvingId === req.id}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 disabled:opacity-60 transition-all shrink-0"
                      >
                        {approvingId === req.id ? (
                          <><RefreshCw className="w-3 h-3 animate-spin" /> Aprobando…</>
                        ) : (
                          <><CheckCircle2 className="w-3 h-3" /> Aprobar</>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Workflow */}
          <details className="group">
            <summary className="cursor-pointer flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors list-none py-2">
              <ChevronDown className="w-3.5 h-3.5 group-open:rotate-180 transition-transform" />
              Ver flujo de trabajo
            </summary>
            <div className="bg-secondary/40 border border-border rounded-xl px-5 py-4 mt-2 text-xs text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground text-sm mb-2">Flujo de trabajo</p>
              <p>① Usuario envía 1€ por Bizum con concepto "OKFoto PRO"</p>
              <p>② Usuario introduce su email y pulsa "Ya he realizado el pago"</p>
              <p>③ Aparece aquí como <strong className="text-amber-400">Pendiente</strong></p>
              <p>④ Verificas el pago en tu app bancaria</p>
              <p>⑤ Haces clic en <strong className="text-primary">Aprobar</strong> → se genera un código y se envía automáticamente al email del usuario</p>
              <p>⑥ El usuario introduce el código → PRO activo al instante</p>
            </div>
          </details>
        </div>
      )}

      {/* ── TAB: Emails ── */}
      {activeTab === "emails" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-sm font-semibold text-foreground">
              Emails registrados
              <span className="ml-2 text-xs text-muted-foreground font-normal">({filteredEmails.length})</span>
            </h2>
            <div className="flex gap-1">
              {(["all", "pending", "approved"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setEmailFilter(f)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-semibold transition-all",
                    emailFilter === f
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f === "all" ? "Todos" : f === "pending" ? "Pendientes" : "Aprobados"}
                </button>
              ))}
            </div>
          </div>

          {loadingRequests ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              <span className="text-sm">Cargando…</span>
            </div>
          ) : filteredEmails.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <AtSign className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No hay emails registrados aún.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEmails.map((req) => (
                <div
                  key={req.id}
                  className={cn(
                    "bg-card border rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-colors",
                    req.status === "pending"
                      ? "border-amber-500/25 bg-amber-500/5"
                      : req.status === "approved"
                      ? "border-emerald-500/20 bg-emerald-500/5"
                      : "border-border"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{req.email}</p>
                      {req.status === "pending" ? (
                        <span className="shrink-0 flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-400/25">
                          <Clock className="w-2.5 h-2.5" /> Pendiente
                        </span>
                      ) : req.status === "approved" ? (
                        <span className="shrink-0 flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-400/15 px-2 py-0.5 rounded-full border border-emerald-400/25">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Aprobado
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(req.created_at).toLocaleString("es-ES")}
                      {req.status === "approved" && req.notes && (
                        <span className="ml-2 font-mono text-primary font-bold">{req.notes}</span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => copyEmail(req.email)}
                    className={cn(
                      "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0",
                      copiedEmail === req.email
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                        : "bg-secondary text-muted-foreground hover:text-foreground border border-border hover:border-primary/30"
                    )}
                  >
                    {copiedEmail === req.email ? (
                      <><Check className="w-3 h-3" /> Copiado</>
                    ) : (
                      <><Copy className="w-3 h-3" /> Copiar</>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={loadRequests}
            disabled={loadingRequests}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg hover:bg-secondary"
          >
            <RefreshCw className={cn("w-3 h-3", loadingRequests && "animate-spin")} />
            Actualizar lista
          </button>
        </div>
      )}

      {/* ── TAB: Generate code ── */}
      {activeTab === "codes" && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-lg">
            <h2 className="text-sm font-semibold text-foreground">Generar código manual</h2>
            <p className="text-xs text-muted-foreground">
              Usa esto si necesitas generar un código manualmente y enviarlo tú mismo.
            </p>
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">
                Nota (opcional) — ej: "María López, pago 01/06"
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Referencia del pago o nombre del usuario"
                className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40"
                onKeyDown={(e) => e.key === "Enter" && generateCode()}
              />
            </div>
            <button
              onClick={generateCode}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Generando...</>
              ) : (
                <><Plus className="w-4 h-4" /> Generar código</>
              )}
            </button>
          </div>

          {codes.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">
                Códigos generados en esta sesión ({codes.length})
              </h2>
              <div className="space-y-2">
                {codes.map((item, i) => (
                  <div
                    key={i}
                    className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between gap-4 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono font-bold text-lg text-primary tracking-widest">
                        {item.code}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {item.note || "Sin nota"} · {item.ts}
                      </p>
                    </div>
                    <button
                      onClick={() => copyCode(item.code)}
                      className={cn(
                        "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0",
                        copiedCode === item.code
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                          : "bg-secondary text-muted-foreground hover:text-foreground border border-border hover:border-primary/30"
                      )}
                    >
                      {copiedCode === item.code ? (
                        <><Check className="w-3 h-3" /> Copiado</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copiar</>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {codes.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <KeyRound className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Aún no has generado ningún código en esta sesión.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
