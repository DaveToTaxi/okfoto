import { Photo, Pin } from "@/types";

export function downloadAsPng(
  imageDataUrl: string,
  pins: Pin[],
  filename: string
): void {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);

    // Scale pin size relative to image dimensions so they're visible on any resolution
    const baseSize = Math.max(canvas.width, canvas.height);
    const pinRadius = Math.round(baseSize * 0.018); // ~1.8% of longest side
    const labelFontSize = Math.round(baseSize * 0.016);
    const labelBoxH = Math.round(labelFontSize * 2.2);
    const labelOffsetX = Math.round(pinRadius * 1.4);

    pins.forEach((pin) => {
      const px = (pin.x / 100) * canvas.width;
      const py = (pin.y / 100) * canvas.height;
      const pinColor = pin.color || "#F59E0B";

      // Pin outer shadow ring
      ctx.beginPath();
      ctx.arc(px, py, pinRadius + 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fill();

      // Pin circle — transparent fill, colored border only
      ctx.beginPath();
      ctx.arc(px, py, pinRadius, 0, Math.PI * 2);
      ctx.fillStyle = "transparent";
      ctx.fill();
      ctx.strokeStyle = pinColor;
      ctx.lineWidth = Math.max(3, pinRadius * 0.28);
      ctx.stroke();

      // Outer shadow stroke
      ctx.beginPath();
      ctx.arc(px, py, pinRadius + 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = Math.max(1, pinRadius * 0.1);
      ctx.stroke();

      // Label background
      const currencySymbol = pin.currency || "€";
      const label = `${pin.title}${pin.price ? " · " + pin.price + " " + currencySymbol : ""}`;
      ctx.font = `bold ${labelFontSize}px Inter, sans-serif`;
      const textWidth = ctx.measureText(label).width;
      const boxW = textWidth + labelFontSize * 1.2;
      const boxH = labelBoxH;
      const boxX = px + labelOffsetX;
      const boxY = py - boxH / 2;

      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, labelFontSize * 0.45);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, boxX + labelFontSize * 0.6, py + labelFontSize * 0.38);
    });

    const link = document.createElement("a");
    link.download = filename.replace(/\.[^.]+$/, "") + "_okfoto.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  img.src = imageDataUrl;
}

export function buildInteractiveHtml(photo: Photo, pins: Pin[]): string {
  const pinsData = JSON.stringify(
    pins.map((p) => ({
      x: p.x,
      y: p.y,
      color: p.color || "#F59E0B",
      title: p.title || "",
      price: p.price || "",
      currency: p.currency || "€",
      url: p.url || "",
    }))
  );

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${photo.name} – OKFoto.es</title>
  <style>
    @keyframes ttInRight {
      from { opacity:0; transform:translateX(-6px) scale(0.93); }
      to   { opacity:1; transform:translateX(0)   scale(1); }
    }
    @keyframes ttInLeft {
      from { opacity:0; transform:translateX(6px) scale(0.93); }
      to   { opacity:1; transform:translateX(0)  scale(1); }
    }
    @keyframes ttInUp {
      from { opacity:0; transform:translateX(-50%) translateY(8px) scale(0.93); }
      to   { opacity:1; transform:translateX(-50%) translateY(0)   scale(1); }
    }
    @keyframes ttInDown {
      from { opacity:0; transform:translateX(-50%) translateY(-8px) scale(0.93); }
      to   { opacity:1; transform:translateX(-50%) translateY(0)    scale(1); }
    }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { background:#0f172a; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; min-height:100vh; font-family:Inter,system-ui,sans-serif; padding:24px 12px; }
    .container { position:relative; display:inline-block; max-width:100%; border-radius:12px; overflow:visible; box-shadow:0 20px 60px rgba(0,0,0,0.6); }
    .container img { border-radius:12px; }
    .container img { display:block; max-width:100%; height:auto; }
    .pin { position:absolute; transform:translate(-50%,-50%); cursor:pointer; z-index:10; overflow:visible !important; }
    .pin-dot {
      width:22px; height:22px; border-radius:50%;
      background:transparent; border:2.5px solid #F59E0B;
      box-shadow:0 0 0 1.5px rgba(0,0,0,0.35),0 2px 8px rgba(0,0,0,0.45);
      transition:transform 0.2s;
    }
    .pin.pin-active .pin-dot { transform:scale(1.25); }
    .pin-tooltip {
      display:none;
      position:absolute;
      top:50%; transform:translateY(-50%);
      width:220px;
      border-radius:14px;
      overflow:hidden;
      box-shadow:0 12px 40px rgba(0,0,0,0.7);
      border:1.5px solid rgba(255,255,255,0.08);
      background:rgba(15,23,42,0.97);
      backdrop-filter:blur(12px);
      pointer-events:auto;
      z-index:100;
    }
    .pin.pin-active .pin-tooltip { display:block; }
    .pin-tooltip.tt-right { animation:ttInRight 0.18s cubic-bezier(0.34,1.56,0.64,1) both; }
    .pin-tooltip.tt-left  { animation:ttInLeft  0.18s cubic-bezier(0.34,1.56,0.64,1) both; }
    .pin-thumb { width:100%; height:110px; display:block; object-fit:cover; }
    .pin-thumb-canvas { display:block; width:100%; height:110px; }
    .pin-info { padding:10px 12px; }
    .pin-title { display:block; font-size:13px; font-weight:700; color:#fff; line-height:1.35; margin-bottom:5px; }
    .pin-price { display:block; font-size:22px; font-weight:800; line-height:1; margin-bottom:8px; }
    .pin-btn {
      display:flex; align-items:center; justify-content:center; gap:5px;
      width:100%; padding:7px 10px; border-radius:8px;
      font-size:12px; font-weight:700; color:#fff;
      text-decoration:none; border:none; cursor:pointer;
      transition:opacity 0.15s,transform 0.1s;
    }
    .pin-btn:hover { opacity:0.88; transform:scale(0.98); }
    .watermark { margin-top:16px; color:#475569; font-size:12px; }
    .watermark a { color:#F59E0B; text-decoration:none; }
    @media (max-width:599px) {
      .pin-tooltip {
        top:auto !important;
        transform:none !important;
        left:50% !important;
        right:auto !important;
        margin-left:-100px;
        width:200px;
        max-width:88vw;
      }
      .pin-tooltip.tt-above {
        bottom:28px;
        animation:ttInUp 0.18s cubic-bezier(0.34,1.56,0.64,1) both;
      }
      .pin-tooltip.tt-below {
        top:28px !important;
        animation:ttInDown 0.18s cubic-bezier(0.34,1.56,0.64,1) both;
      }
    }
  </style>
</head>
<body>
  <div class="container" id="container">
    <img id="main-img" src="${photo.dataUrl}" alt="${photo.name}" />
  </div>
  <p class="watermark">Creado con <a href="https://okfoto.es" target="_blank">OKFoto.es</a></p>
  <script>
    const PINS = ${pinsData};
    const img = document.getElementById('main-img');
    const container = document.getElementById('container');

    function buildPins() {
      document.querySelectorAll('.pin').forEach(el => el.remove());
      PINS.forEach(function(pin) {
        const wrapper = document.createElement('div');
        wrapper.className = 'pin';
        wrapper.style.left = pin.x + '%';
        wrapper.style.top  = pin.y + '%';

        const dot = document.createElement('div');
        dot.className = 'pin-dot';
        dot.style.borderColor = pin.color;
        wrapper.appendChild(dot);

        const tooltip = document.createElement('div');
        const isRight = pin.x > 55;
        const isBottom = pin.y > 55;
        tooltip.className = 'pin-tooltip ' + (isRight ? 'tt-left' : 'tt-right') + ' ' + (isBottom ? 'tt-above' : 'tt-below');
        tooltip.style.borderColor = pin.color + '40';
        if (isRight) {
          tooltip.style.right = '28px';
        } else {
          tooltip.style.left = '28px';
        }

        // Cropped canvas thumbnail
        const canvas = document.createElement('canvas');
        canvas.className = 'pin-thumb-canvas';
        canvas.width = 220; canvas.height = 110;
        tooltip.appendChild(canvas);
        (function(c, p) {
          const ctx = c.getContext('2d');
          const src = new Image();
          src.onload = function() {
            const iw = src.naturalWidth, ih = src.naturalHeight;
            const pinX = (p.x/100)*iw, pinY = (p.y/100)*ih;
            const sW = 280, sH = 140;
            const sX = Math.max(0, Math.min(iw-sW, pinX-sW/2));
            const sY = Math.max(0, Math.min(ih-sH, pinY-sH/2));
            ctx.drawImage(src, sX, sY, sW, sH, 0, 0, 220, 110);
            const g = ctx.createLinearGradient(0,0,0,110);
            g.addColorStop(0,'rgba(0,0,0,0.06)');
            g.addColorStop(1,'rgba(0,0,0,0.55)');
            ctx.fillStyle = g; ctx.fillRect(0,0,220,110);
            const scale = 220/280;
            const dX = Math.min(212,Math.max(8,(pinX-sX)*scale));
            const dY = Math.min(102,Math.max(8,(pinY-sY)*scale));
            ctx.beginPath(); ctx.arc(dX,dY,8,0,Math.PI*2);
            ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.fill();
            ctx.beginPath(); ctx.arc(dX,dY,6,0,Math.PI*2);
            ctx.strokeStyle=p.color; ctx.lineWidth=2; ctx.stroke();
          };
          src.src = img.src;
        })(canvas, pin);

        // Info block
        const info = document.createElement('div');
        info.className = 'pin-info';
        if (pin.title) {
          const t = document.createElement('span');
          t.className = 'pin-title'; t.textContent = pin.title;
          info.appendChild(t);
        }
        if (pin.price) {
          const pr = document.createElement('span');
          pr.className = 'pin-price'; pr.style.color = pin.color;
          pr.textContent = pin.price + ' ' + pin.currency;
          info.appendChild(pr);
        }
        if (pin.url) {
          const a = document.createElement('a');
          a.className = 'pin-btn';
          a.href = pin.url; a.target = '_blank'; a.rel = 'noopener';
          a.style.background = pin.color;
          a.innerHTML = '&#128722; Ir a tienda &#8599;';
          a.addEventListener('click', function(e){ e.stopPropagation(); });
          info.appendChild(a);
        }
        tooltip.appendChild(info);
        wrapper.appendChild(tooltip);
        container.appendChild(wrapper);

        // Hover management: keep tooltip open while cursor is on dot OR tooltip
        var hideTimer = null;
        function showTT() {
          clearTimeout(hideTimer);
          wrapper.classList.add('pin-active');
        }
        function hideTT() {
          hideTimer = setTimeout(function(){ wrapper.classList.remove('pin-active'); }, 120);
        }
        wrapper.addEventListener('mouseenter', showTT);
        wrapper.addEventListener('mouseleave', hideTT);
        tooltip.addEventListener('mouseenter', showTT);
        tooltip.addEventListener('mouseleave', hideTT);
      });
    }

    if (img.complete) { buildPins(); }
    else { img.addEventListener('load', buildPins); }

    // Rebuild on resize so tooltip direction reacts to iframe/modal width changes
    let resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildPins, 80);
    });

    // Also observe the container element itself for size changes
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildPins, 80);
      }).observe(container);
    }
  <\/script>
</body>
</html>`;
}

export function downloadAsHtml(photo: Photo): void {
  const html = buildInteractiveHtml(photo, photo.pins);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const link = document.createElement("a");
  link.download = photo.name.replace(/\.[^.]+$/, "") + "_okfoto.html";
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
