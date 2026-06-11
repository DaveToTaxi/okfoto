import { Link } from "react-router-dom";
import { Home, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
        <MapPin className="w-10 h-10 text-primary" />
      </div>
      <h1 className="font-display font-800 text-6xl text-primary mb-2">404</h1>
      <h2 className="font-display font-700 text-2xl text-foreground mb-3">
        Página no encontrada
      </h2>
      <p className="text-muted-foreground mb-8">
        Parece que este pin lleva a ningún sitio. La página que buscas no existe o ha sido movida.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
      >
        <Home className="w-4 h-4" />
        Volver al inicio
      </Link>
    </div>
  );
}
