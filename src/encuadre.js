// Cálculos puros del encuadre. Todo va en píxeles del marco de salida (1024×576 = 40 % de 2560×1440).
// Un encuadre es { s, x, y }: escala (px de salida por px de la imagen) y posición de su esquina superior izquierda.
export const SALIDA = { ancho: 1024, alto: 576 };

/** Zoom mínimo = imagen entera (con bordes negros), cubrir = llena el marco, máximo = 4× cubrir. */
export function zoomLimites(w, h) {
  const min = Math.min(SALIDA.ancho / w, SALIDA.alto / h);
  const cubrir = Math.max(SALIDA.ancho / w, SALIDA.alto / h);
  return { min, cubrir, max: cubrir * 4 };
}

/** Mantiene la imagen dentro del marco: si es más grande no deja huecos, si es más chica no se sale. */
export function limitar({ s, x, y }, w, h) {
  const eje = (pos, lado, marco) =>
    lado >= marco ? Math.min(0, Math.max(marco - lado, pos)) : Math.min(marco - lado, Math.max(0, pos));
  return { s, x: eje(x, w * s, SALIDA.ancho), y: eje(y, h * s, SALIDA.alto) };
}

/** Encuadre inicial: llena el marco, centrado (como una foto de perfil). */
export function inicial(w, h) {
  const s = zoomLimites(w, h).cubrir;
  return limitar({ s, x: (SALIDA.ancho - w * s) / 2, y: (SALIDA.alto - h * s) / 2 }, w, h);
}

/** Cambia el zoom manteniendo fijo el centro del marco. */
export function hacerZoom(e, s, w, h) {
  const cx = SALIDA.ancho / 2;
  const cy = SALIDA.alto / 2;
  const k = s / e.s;
  return limitar({ s, x: cx - (cx - e.x) * k, y: cy - (cy - e.y) * k }, w, h);
}

/** Tamaño del archivo: 1024×576, o menos si eso obligaría a ampliar la imagen (nunca se amplía). */
export function tamanoSalida(s) {
  const f = Math.min(1, 1 / s);
  return { f, ancho: Math.round(SALIDA.ancho * f), alto: Math.round(SALIDA.alto * f) };
}

/** Posición 0–1000 del control de zoom (escala logarítmica entre el mínimo y el máximo). */
export const zoomAControl = (s, lim) => Math.round((1000 * Math.log(s / lim.min)) / Math.log(lim.max / lim.min));
export const controlAZoom = (t, lim) => lim.min * (lim.max / lim.min) ** (t / 1000);

/** Lee el marcador SOF de un JPEG: 'baseline', 'progresivo', 'otro' o null si no es JPEG. */
export function tipoJpeg(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 3 < b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; } // bytes de relleno entre segmentos
    if (m === 0xc0) return 'baseline';
    if (m === 0xc2) return 'progresivo';
    if (m >= 0xc1 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return 'otro';
    i += 2 + ((b[i + 2] << 8) | b[i + 3]);
  }
  return null;
}
