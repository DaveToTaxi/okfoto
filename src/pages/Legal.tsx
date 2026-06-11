import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  // Scroll to top whenever a legal page is rendered
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al inicio
      </Link>
      <h1 className="font-display font-800 text-3xl text-foreground mb-2">{title}</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Última actualización: {new Date().toLocaleDateString("es-ES")}
      </p>
      <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed [&_h2]:font-display [&_h2]:font-700 [&_h2]:text-xl [&_h2]:text-foreground [&_h2]:mt-8 [&_h2]:mb-3 [&_strong]:text-foreground [&_a]:text-primary [&_a]:no-underline hover:[&_a]:underline">
        {children}
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <LegalLayout title="Política de Privacidad">
      <p>
        En cumplimiento del <strong>Reglamento General de Protección de Datos (RGPD) (UE) 2016/679</strong> y la{" "}
        <strong>Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD)</strong>, le informamos sobre el tratamiento de sus datos personales.
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        <strong>Titular:</strong> OKFoto.es<br />
        <strong>Ámbito territorial:</strong> España<br />
        <strong>Correo electrónico de contacto:</strong>{" "}
        <a href="mailto:hola@okfoto.es">hola@okfoto.es</a>
      </p>

      <h2>2. Datos recogidos y finalidad</h2>
      <p>
        OKFoto.es <strong>no recoge ni almacena datos personales en servidores propios</strong>. Las imágenes que el usuario carga son procesadas íntegramente en el navegador del propio usuario (<em>client-side processing</em>) y no son enviadas a ningún servidor externo bajo ningún concepto.
      </p>
      <p>
        Para la gestión del acceso PRO, el usuario realiza un pago único directamente a través de la aplicación <strong>Bizum</strong>, cuya política de privacidad es completamente independiente de OKFoto.es. OKFoto.es no tiene acceso a los datos bancarios ni de identidad del usuario.
      </p>
      <p>
        En caso de contacto voluntario por correo electrónico, se tratan los datos mínimos necesarios (dirección de email y contenido del mensaje) exclusivamente para atender la consulta planteada.
      </p>

      <h2>3. Base jurídica del tratamiento</h2>
      <p>El tratamiento se ampara en las siguientes bases legales:</p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li><strong>Art. 6.1.b RGPD:</strong> ejecución de un contrato o medidas precontractuales a petición del interesado.</li>
        <li><strong>Art. 6.1.f RGPD:</strong> interés legítimo del responsable en mejorar el servicio.</li>
        <li><strong>Art. 6.1.a RGPD:</strong> consentimiento del usuario cuando sea aplicable.</li>
      </ul>

      <h2>4. Conservación de datos</h2>
      <p>
        Los datos de contacto por email se conservan el tiempo necesario para resolver la consulta y, en su caso, durante los plazos legalmente exigibles. Los datos almacenados en el navegador mediante <em>localStorage</em> son de exclusiva responsabilidad del usuario y pueden eliminarse en cualquier momento desde la configuración del navegador, sin necesidad de comunicación alguna a OKFoto.es.
      </p>

      <h2>5. Derechos de los usuarios</h2>
      <p>
        De conformidad con el RGPD y la LOPDGDD, el usuario puede ejercer los siguientes derechos ante OKFoto.es:
      </p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li><strong>Acceso:</strong> conocer qué datos personales se tratan.</li>
        <li><strong>Rectificación:</strong> corregir datos inexactos o incompletos.</li>
        <li><strong>Supresión ("derecho al olvido"):</strong> solicitar la eliminación de sus datos.</li>
        <li><strong>Oposición:</strong> oponerse al tratamiento en determinados supuestos.</li>
        <li><strong>Limitación del tratamiento:</strong> restringir el tratamiento en los casos previstos.</li>
        <li><strong>Portabilidad:</strong> recibir sus datos en formato estructurado.</li>
      </ul>
      <p className="mt-3">
        Para ejercer cualquiera de estos derechos, diríjase a{" "}
        <a href="mailto:hola@okfoto.es">hola@okfoto.es</a>. También tiene derecho a presentar una reclamación ante la{" "}
        <strong>Agencia Española de Protección de Datos (AEPD)</strong> en{" "}
        <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>.
      </p>

      <h2>6. Medidas de seguridad</h2>
      <p>
        OKFoto.es aplica medidas técnicas y organizativas adecuadas para garantizar la seguridad e integridad de los datos, incluyendo el uso de protocolo <strong>HTTPS</strong> y el procesamiento local de imágenes sin transferencia a terceros.
      </p>

      <h2>7. Transferencias internacionales de datos</h2>
      <p>
        No se realizan transferencias internacionales de datos personales. Todo el procesamiento de imágenes tiene lugar de forma local en el dispositivo del usuario.
      </p>

      <h2>8. Menores de edad</h2>
      <p>
        OKFoto.es no está dirigido a menores de 14 años. En caso de tener conocimiento de que un menor ha proporcionado datos personales sin el consentimiento de sus tutores, procederemos a su eliminación inmediata.
      </p>

      <h2>9. Modificaciones de la política</h2>
      <p>
        OKFoto.es se reserva el derecho a actualizar esta Política de Privacidad. Los cambios serán publicados en esta misma página indicando la fecha de la última actualización.
      </p>
    </LegalLayout>
  );
}

export function Terms() {
  return (
    <LegalLayout title="Términos y Condiciones">
      <p>
        El acceso y uso de OKFoto.es (en adelante, "el Servicio") implica la aceptación plena y sin reservas de los presentes Términos y Condiciones. Si no está de acuerdo con los mismos, le rogamos que no utilice el Servicio.
      </p>

      <h2>1. Datos identificativos del titular</h2>
      <p>
        <strong>Denominación:</strong> OKFoto.es<br />
        <strong>País de establecimiento:</strong> España<br />
        <strong>Contacto:</strong> <a href="mailto:hola@okfoto.es">hola@okfoto.es</a>
      </p>

      <h2>2. Objeto del servicio</h2>
      <p>
        OKFoto.es es una herramienta web que permite a los usuarios etiquetar productos en imágenes mediante pines interactivos, añadir título, precio y enlace web a cada pin, y descargar el resultado en formato PNG (Imagen Estática) o HTML (Imagen Interactiva con hipervínculos).
      </p>

      <h2>3. Condiciones de uso</h2>
      <p>El usuario se compromete a utilizar el Servicio de forma lícita y conforme a la normativa vigente. Queda expresamente prohibido:</p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li>Subir contenido ilícito, ofensivo, pornográfico, violento o que infrinja derechos de propiedad intelectual o industrial de terceros.</li>
        <li>Utilizar el Servicio con fines fraudulentos, engañosos o para inducir a error a los consumidores.</li>
        <li>Reproducir, distribuir, modificar, descompilar o realizar ingeniería inversa del código fuente de OKFoto.es sin autorización expresa y por escrito del titular.</li>
        <li>Realizar acciones que puedan dañar, saturar o deteriorar los sistemas, redes o equipos de OKFoto.es o de terceros.</li>
      </ul>

      <h2>4. Plan gratuito y acceso PRO</h2>
      <p>
        El plan gratuito permite procesar hasta <strong>3 imágenes de forma acumulativa</strong> (las imágenes eliminadas siguen contabilizando). El acceso PRO se activa mediante un <strong>pago único de 10 € a través de Bizum</strong> y proporciona acceso ilimitado y permanente a todas las funcionalidades. No existen cargos recurrentes ni mensualidades.
      </p>
      <p>
        Una vez realizado el pago único, OKFoto.es enviará un código de activación al email indicado por el usuario. Dicho código activa el acceso PRO de forma indefinida, sin necesidad de renovaciones ni de comunicación adicional por parte del usuario.
      </p>
      <p>
        OKFoto.es se reserva el derecho a verificar la realización del pago antes de emitir el código de activación PRO.
      </p>

      <h2>5. Derecho de desistimiento</h2>
      <p>
        De acuerdo con el artículo 103.m) del Real Decreto Legislativo 1/2007 (TRLGDCU), el derecho de desistimiento <strong>no es aplicable</strong> una vez que el contenido digital ha comenzado a ejecutarse y el usuario ha prestado consentimiento expreso, perdiendo así dicho derecho. Al tratarse de un pago único sin renovaciones, no existen cargos futuros que cancelar.
      </p>

      <h2>6. Propiedad intelectual e industrial</h2>
      <p>
        El usuario es el único responsable del contenido de las imágenes que carga y garantiza disponer de todos los derechos necesarios para su uso. OKFoto.es no reivindica ningún derecho de propiedad sobre las imágenes ni los pines generados por el usuario.
      </p>
      <p>
        La marca, logotipo, diseño, interfaz y código fuente de OKFoto.es están protegidos por la normativa vigente en materia de propiedad intelectual e industrial. Queda prohibida su reproducción total o parcial sin autorización expresa.
      </p>

      <h2>7. Limitación de responsabilidad</h2>
      <p>OKFoto.es no asume responsabilidad alguna por:</p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li>La pérdida de datos almacenados en el <em>localStorage</em> del navegador del usuario.</li>
        <li>El uso indebido de las imágenes, pines o hipervínculos generados mediante el Servicio.</li>
        <li>La disponibilidad ininterrumpida del Servicio; pueden producirse interrupciones por mantenimiento o causas técnicas.</li>
        <li>Los daños derivados de errores en los enlaces incluidos en los pines por el propio usuario.</li>
        <li>El contenido de los sitios web de terceros enlazados desde los pines.</li>
      </ul>

      <h2>8. Legislación aplicable y jurisdicción</h2>
      <p>
        Los presentes Términos y Condiciones se rigen por la <strong>legislación española</strong>. Para la resolución de cualquier controversia derivada del uso del Servicio, las partes se someten a los Juzgados y Tribunales del domicilio del usuario consumidor, conforme al artículo 52.3 de la LEC y sin perjuicio del derecho del usuario a acudir a sistemas de resolución alternativa de litigios en materia de consumo (ODR Platform de la UE).
      </p>

      <h2>9. Modificaciones de los términos</h2>
      <p>
        OKFoto.es se reserva el derecho a modificar los presentes Términos y Condiciones. Los cambios serán publicados en esta misma página con indicación de la fecha de actualización, y entrarán en vigor desde su publicación. El uso continuado del Servicio tras la publicación de los cambios implica la aceptación de los nuevos términos.
      </p>
    </LegalLayout>
  );
}

export function Cookies() {
  return (
    <LegalLayout title="Política de Cookies">
      <p>
        En cumplimiento del artículo 22.2 de la <strong>Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE)</strong> y el <strong>RGPD (UE) 2016/679</strong>, le informamos sobre el uso de tecnologías de almacenamiento local en OKFoto.es.
      </p>

      <h2>1. ¿Qué son las cookies y el almacenamiento local?</h2>
      <p>
        Las cookies son pequeños archivos de texto que un sitio web deposita en el dispositivo del usuario. OKFoto.es no utiliza cookies en sentido estricto, sino <strong>localStorage</strong>, una tecnología de almacenamiento del navegador que funciona de forma similar pero no envía datos al servidor en cada solicitud HTTP.
      </p>

      <h2>2. Tecnologías de almacenamiento utilizadas</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse mt-3">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 pr-4 text-foreground font-semibold">Identificador</th>
              <th className="text-left py-2 pr-4 text-foreground font-semibold">Tipo</th>
              <th className="text-left py-2 pr-4 text-foreground font-semibold">Finalidad</th>
              <th className="text-left py-2 text-foreground font-semibold">Duración</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            <tr>
              <td className="py-2 pr-4 font-mono text-xs text-primary">okfoto_state</td>
              <td className="py-2 pr-4">Técnico esencial / localStorage</td>
              <td className="py-2 pr-4">Almacenar fotos, pines, configuración y estado del acceso PRO en el navegador del usuario</td>
              <td className="py-2">Persistente (hasta borrado manual)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4">
        OKFoto.es <strong>no utiliza cookies de terceros, cookies de publicidad ni cookies de seguimiento o analíticas</strong>. No se comparte ningún dato con plataformas de publicidad ni redes de seguimiento.
      </p>

      <h2>3. Cookies de terceros – Google Translate</h2>
      <p>
        OKFoto.es integra el widget de <strong>Google Translate</strong> para facilitar la traducción del contenido a otros idiomas. Al interactuar con este widget, Google puede establecer sus propias cookies de conformidad con la{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Política de Privacidad de Google
        </a>
        . El uso de esta funcionalidad es voluntario; si no desea que Google establezca cookies, no utilice el traductor.
      </p>

      <h2>4. Base jurídica</h2>
      <p>
        El almacenamiento mediante <em>localStorage</em> de OKFoto.es tiene carácter <strong>estrictamente necesario</strong> para la prestación del servicio solicitado por el usuario, quedando exento de la obligación de obtener consentimiento previo en virtud del artículo 22.2 LSSI-CE y el Considerando 25 de la Directiva 2002/58/CE.
      </p>

      <h2>5. Cómo gestionar o eliminar los datos almacenados</h2>
      <p>
        Puede eliminar los datos almacenados por OKFoto.es en su navegador siguiendo estas instrucciones:
      </p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li><strong>Chrome / Edge:</strong> Configuración → Privacidad y seguridad → Borrar datos de navegación → Cookies y otros datos del sitio</li>
        <li><strong>Firefox:</strong> Ajustes → Privacidad y Seguridad → Cookies y datos del sitio → Limpiar datos</li>
        <li><strong>Safari:</strong> Preferencias → Privacidad → Administrar datos del sitio web → Eliminar</li>
      </ul>
      <p className="mt-3">
        <strong>Aviso:</strong> Eliminar el <em>localStorage</em> de OKFoto.es supondrá la pérdida permanente de todas las fotos, pines y el estado de activación del acceso PRO almacenados localmente. Esta acción es irreversible.
      </p>

      <h2>6. Más información</h2>
      <p>
        Para cualquier consulta relacionada con esta Política de Cookies, puede contactarnos en{" "}
        <a href="mailto:hola@okfoto.es">hola@okfoto.es</a>. También puede consultar las directrices de la{" "}
        <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
          Agencia Española de Protección de Datos (AEPD)
        </a>{" "}
        sobre el uso de cookies.
      </p>
    </LegalLayout>
  );
}

export default Privacy;
