import { Link, useNavigate } from "react-router-dom";
import { Photo } from "@/types";
import { Pencil, Trash2, MapPin, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  photos: Photo[];
  onDelete: (id: string) => void;
}

export default function PhotoGallery({ photos, onDelete }: Props) {
  const navigate = useNavigate();

  if (photos.length === 0) return null;

  return (
    <div>
      <h2 className="font-display font-700 text-xl text-foreground mb-4">
        Mis fotos guardadas
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video overflow-hidden bg-secondary">
              <img
                src={photo.dataUrl}
                alt={photo.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {/* Pin count badge */}
              {photo.pins.length > 0 && (
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
                  <MapPin className="w-3 h-3 text-primary fill-primary" />
                  {photo.pins.length} {photo.pins.length === 1 ? "pin" : "pines"}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-3">
              <p className="text-sm font-medium text-foreground truncate mb-1">{photo.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                <Calendar className="w-3 h-3" />
                {new Date(photo.createdAt).toLocaleDateString("es-ES")}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/editor/${photo.id}`)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-150"
                >
                  <Pencil className="w-3 h-3" />
                  Editar
                </button>
                <button
                  onClick={() => {
                    if (confirm("¿Eliminar esta foto y todos sus pines?")) {
                      onDelete(photo.id);
                    }
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
