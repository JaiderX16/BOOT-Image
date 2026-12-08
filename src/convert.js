// Carga y exporta en el navegador: JPG baseline o GIF animado con el encuadre elegido.
import { tamanoSalida, tipoJpeg } from './encuadre.js';

const MAX_BYTES = 35e6; // NitroSense rechaza 35 MB o más

export const leer = (blob) =>
  new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => mal(r.error);
    r.readAsDataURL(blob);
  });

/** Abre el archivo. `src` es la vista previa (un GIF se sigue animando en el encuadre). */
export async function cargar(file) {
  const src = await leer(file);
  const img = new Image();
  img.src = src;
  await img.decode().catch(() => {
    throw new Error('no es una imagen que este navegador pueda abrir');
  });
  return {
    file,
    src,
    img,
    ancho: img.naturalWidth,
    alto: img.naturalHeight,
    esGif: file.type === 'image/gif' || /\.gif$/i.test(file.name),
    nombre: file.name.replace(/\.[^.]+$/, ''),
  };
}

function lienzo(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

// Fondo negro (lo transparente y lo que queda fuera de la imagen) y la imagen con su encuadre.
function pintar(ctx, fuente, w, h, e, out) {
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, out.ancho, out.alto);
  ctx.drawImage(fuente, e.x * out.f, e.y * out.f, w * e.s * out.f, h * e.s * out.f);
}

/** Genera el archivo final. Lanza un Error con mensaje legible si no cumple lo que pide NitroSense. */
export async function exportar(item, e) {
  const out = tamanoSalida(e.s);
  const [c, ctx] = lienzo(out.ancho, out.alto);
  let blob;
  if (item.esGif) {
    blob = await exportarGif(item, e, out, ctx);
  } else {
    pintar(ctx, item.img, item.ancho, item.alto, e, out);
    blob = await new Promise((ok, mal) =>
      c.toBlob((b) => (b ? ok(b) : mal(new Error('no se pudo crear el JPG'))), 'image/jpeg', 0.92),
    );
    // La BIOS no lee JPG progresivos: se comprueba el archivo que sale, no se supone.
    const tipo = tipoJpeg(new Uint8Array(await blob.slice(0, 65536).arrayBuffer()));
    if (tipo !== 'baseline') throw new Error(`el navegador generó un JPG ${tipo ?? 'inválido'}; prueba con Chrome, Edge o Firefox`);
  }
  if (blob.size >= MAX_BYTES) {
    throw new Error(`pesa ${Math.round(blob.size / 1e6)} MB y NitroSense acepta menos de 35 MB; acerca el zoom o usa un GIF más corto`);
  }
  return { blob, nombre: `${item.nombre}_logo.${item.esGif ? 'gif' : 'jpg'}`, ancho: out.ancho, alto: out.alto };
}

// Recompone cada cuadro (los GIF guardan solo el trozo que cambia) y lo vuelve a codificar ya encuadrado.
async function exportarGif(item, e, out, ctx) {
  // Carga diferida: solo se bajan al exportar un GIF (y gifenc es CommonJS en Node)
  const [{ parseGIF, decompressFrames }, { GIFEncoder, quantize, applyPalette }] = await Promise.all([import('gifuct-js'), import('gifenc')]);
  const gif = parseGIF(await item.file.arrayBuffer());
  const cuadros = decompressFrames(gif, true);
  if (!cuadros.length) throw new Error('el GIF no tiene cuadros');
  const W = gif.lsd.width;
  const H = gif.lsd.height;
  const [comp, cctx] = lienzo(W, H);
  const [parche, pctx] = lienzo(1, 1);
  const enc = GIFEncoder();
  let previo = null;
  let guardado = null;
  for (const cuadro of cuadros) {
    // Desecho del cuadro anterior: 2 = borrar su zona, 3 = volver a como estaba antes de él.
    if (previo?.disposalType === 2) cctx.clearRect(previo.dims.left, previo.dims.top, previo.dims.width, previo.dims.height);
    if (previo?.disposalType === 3 && guardado) cctx.putImageData(guardado, 0, 0);
    guardado = cuadro.disposalType === 3 ? cctx.getImageData(0, 0, W, H) : null;
    const { width, height, left, top } = cuadro.dims;
    parche.width = width;
    parche.height = height;
    pctx.putImageData(new ImageData(cuadro.patch, width, height), 0, 0);
    cctx.drawImage(parche, left, top);
    pintar(ctx, comp, W, H, e, out);
    const rgba = ctx.getImageData(0, 0, out.ancho, out.alto).data;
    const paleta = quantize(rgba, 256);
    enc.writeFrame(applyPalette(rgba, paleta), out.ancho, out.alto, { palette: paleta, delay: cuadro.delay });
    previo = cuadro;
    await new Promise((r) => setTimeout(r)); // deja respirar a la interfaz entre cuadros
  }
  enc.finish();
  return new Blob([enc.bytes()], { type: 'image/gif' });
}
