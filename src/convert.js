// Logo de arranque de NitroSense: JPG baseline que quepa en el 40 % de la pantalla (1024×576 en 2560×1440).
export const LIMITE = { ancho: 1024, alto: 576 };

/** Tamaño que cabe en el límite manteniendo la proporción; nunca amplía. */
export function encajar(ancho, alto, max = LIMITE) {
  const k = Math.min(1, max.ancho / ancho, max.alto / alto);
  const lado = (v, tope) => Math.min(tope, Math.max(1, Math.round(v * k)));
  return { ancho: lado(ancho, max.ancho), alto: lado(alto, max.alto) };
}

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

const leer = (blob) =>
  new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => mal(r.error);
    r.readAsDataURL(blob);
  });

async function decodificar(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Formatos que createImageBitmap no abre en este navegador: lo intenta <img>.
    const img = new Image();
    img.src = await leer(file);
    await img.decode().catch(() => {
      throw new Error('no es una imagen que este navegador pueda abrir');
    });
    return img;
  }
}

/** Convierte un archivo de imagen al JPG del logo. Lanza un Error con mensaje legible si no puede. */
export async function convertir(file) {
  const img = await decodificar(file);
  const original = { ancho: img.naturalWidth || img.width, alto: img.naturalHeight || img.height };
  const { ancho, alto } = encajar(original.ancho, original.alto);
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = 'black'; // lo transparente queda negro, como la pantalla de arranque
  ctx.fillRect(0, 0, ancho, alto);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, ancho, alto);
  img.close?.();
  const blob = await new Promise((ok, mal) =>
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('no se pudo crear el JPG'))), 'image/jpeg', 0.92),
  );
  // La BIOS no lee JPG progresivos: se comprueba el archivo que sale, no se supone.
  const tipo = tipoJpeg(new Uint8Array(await blob.slice(0, 65536).arrayBuffer()));
  if (tipo !== 'baseline') throw new Error(`el navegador generó un JPG ${tipo ?? 'inválido'}; prueba con Chrome, Edge o Firefox`);
  return {
    url: await leer(blob),
    nombre: `${file.name.replace(/\.[^.]+$/, '')}_logo.jpg`,
    ancho,
    alto,
    bytes: blob.size,
    original,
  };
}
