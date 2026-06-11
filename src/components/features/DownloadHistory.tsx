import { useState } from "react";
import { History, Download, Code2, Trash2, ChevronDown, ChevronUp, Clock } from "lucide-react";
import { DownloadRecord } from "@/hooks/useDownloadHistory";
import { cn } from "@/lib/utils";

interface Props {
  records: DownloadRecord[];
  onClear: () => void;
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();

  const time = d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Hoy ${time}`;

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const isYesterday =
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear();
  if (isYesterday) return `Ayer ${time}`;

  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" }) + " " + time;
}

export default function DownloadHistory({ records, onClear }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden mt-4">
      {/* Toggle header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">Historial de descargas</span>
          {records.length > 0 && (
            <span className="bg-primary/15 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
              {records.length}
            </span>
          )}
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {open && (
        <>
          {records.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <Clock className="w-6 h-6 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">Aún no hay descargas para esta foto.</p>
            </div>
          ) : (
            <>
              <div className="border-t border-border divide-y divide-border/60 max-h-56 overflow-y-auto">
                {records.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                  >
                    <span
                      className={cn(
                        "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                        r.type === "png"
                          ? "bg-amber-500/15"
                          : "bg-sky-500/15"
                      )}
                    >
                      {r.type === "png" ? (
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <Code2 className="w-3.5 h-3.5 text-sky-400" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground">
                        {r.type === "png" ? "Imagen Estática (PNG)" : "Imagen Interactiva (HTML)"}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(r.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-border px-4 py-2.5 flex justify-end">
                <button
                  onClick={onClear}
                  className="flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Borrar historial
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
