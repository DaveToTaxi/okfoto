import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border/60 bg-card/50 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <MapPin className="w-3.5 h-3.5 text-primary-foreground fill-primary-foreground" />
              </div>
              <span className="font-display font-700 text-lg">
                <span className="text-primary">OK</span>Foto.es
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Etiqueta productos en tus fotos con pines interactivos. Descarga en PNG o HTML con hipervínculos.
            </p>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacidad" className="hover:text-primary transition-colors">Política de Privacidad</Link></li>
              <li><Link to="/terminos" className="hover:text-primary transition-colors">Términos y Condiciones</Link></li>
              <li><Link to="/cookies" className="hover:text-primary transition-colors">Política de Cookies</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Información</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Titular: OKFoto.es</li>
              <li>País: España</li>
              <li>
                Contacto:{" "}
                <a href="mailto:hola@okfoto.es" className="hover:text-primary transition-colors">
                  hola@okfoto.es
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {year} OKFoto.es – Todos los derechos reservados.</p>
          <p>
            Las imágenes se procesan localmente en tu navegador.{" "}
            <span className="text-primary">Tu privacidad, garantizada.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
