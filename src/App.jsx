import { useRef, useState } from 'react';
import { BookOpen, Check, Copy, Download, ImagePlus, Moon, Sun, TriangleAlert, Upload, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AppShell, Button, Card, IconButton, Panel, Row, SectionLabel, Toast, Well, ICON, T2, T3, cx } from './components/ui';
import { useTheme } from './use-theme';
import { cargar, exportar, leer } from './convert.js';
import { SALIDA, controlAZoom, hacerZoom, inicial, limitar, tamanoSalida, zoomAControl, zoomLimites } from './encuadre.js';

const NAV = [
  { id: 'convertir', label: 'Convertir', icon: <ImagePlus size={ICON.dock} /> },
  { id: 'guia', label: 'Guía', icon: <BookOpen size={ICON.dock} /> },
];

const COMANDOS = ['mountvol S: /S', 'label S: ESP', 'New-Item -ItemType Directory -Force S:\\EFI\\OEM', 'mountvol S: /D'].join('\n');
const LIMITE_TXT = `${SALIDA.ancho}×${SALIDA.alto}`;
const kb = (n) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1e6).toFixed(1)} MB`);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [pagina, setPagina] = useState('convertir');
  // Las imágenes y su encuadre viven aquí para no perderse al pasar por la Guía.
  const [items, setItems] = useState([]);
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef();
  const avisar = (texto, tono = 'success') => {
    clearTimeout(temporizador.current);
    setAviso({ texto, tono });
    temporizador.current = setTimeout(() => setAviso(null), 3500);
  };

  return (
    <AppShell nav={NAV} active={pagina} onNavigate={setPagina}>
      <div className="flex flex-col gap-4">
        <header className="flex items-center gap-3 px-2">
          <h1 className="t-title flex-1">{pagina === 'convertir' ? 'Logo de arranque' : 'Guía'}</h1>
          {/* Suelto sobre el fondo de la página → 48 (floating) */}
          <IconButton floating label={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={ICON.button} /> : <Moon size={ICON.button} />}
          </IconButton>
        </header>
        {pagina === 'convertir' ? <Convertir items={items} setItems={setItems} avisar={avisar} /> : <Guia avisar={avisar} />}
      </div>
      <Toast
        message={aviso?.texto}
        tone={aviso?.tono}
        icon={aviso?.tono === 'danger' ? <TriangleAlert size={ICON.pill} /> : <Check size={ICON.pill} />}
      />
    </AppShell>
  );
}

function Convertir({ items, setItems, avisar }) {
  const entrada = useRef(null);
  const [encima, setEncima] = useState(false);

  async function abrir(archivos) {
    const fallos = [];
    for (const f of archivos) {
      try {
        const item = await cargar(f);
        setItems((prev) => [{ id: crypto.randomUUID(), e: inicial(item.ancho, item.alto), ...item }, ...prev]);
      } catch (e) {
        fallos.push(`${f.name}: ${e.message}`);
      }
    }
    if (fallos.length) avisar(fallos.length === 1 ? fallos[0] : `${fallos.length} archivos no se pudieron abrir`, 'danger');
  }

  const cambiar = (id, e) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, e } : it)));
  const quitar = (id) => setItems((prev) => prev.filter((it) => it.id !== id));

  return (
    <>
      <Panel
        aria-label="Subir imágenes"
        className={cx(encima && 'ring-2 ring-[var(--focus-ring)]')}
        onDragOver={(ev) => {
          ev.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(ev) => {
          ev.preventDefault();
          setEncima(false);
          abrir([...ev.dataTransfer.files]);
        }}
      >
        <Well className="flex flex-col items-center gap-3 py-8 text-center">
          <span className={T3}>
            <ImagePlus size={ICON.button} />
          </span>
          <p className="text-sm font-semibold">Arrastra tus imágenes aquí</p>
          <p className={cx('text-xs', T3)}>
            PNG, JPG, WebP o GIF animado. Luego arrastra la imagen para encuadrarla en {LIMITE_TXT}.
          </p>
          <Button variant="primary" onClick={() => entrada.current?.click()}>
            <Upload size={ICON.button} />
            Elegir imágenes
          </Button>
          {/* Selector de archivos nativo, oculto: lo abre el botón de arriba */}
          <input
            ref={entrada}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(ev) => {
              const archivos = [...ev.target.files];
              ev.target.value = '';
              abrir(archivos);
            }}
          />
        </Well>
      </Panel>

      {items.length > 0 && <SectionLabel className="mt-2">Encuadra y descarga</SectionLabel>}
      {items.map((it) => (
        <Editor key={it.id} item={it} onCambio={(e) => cambiar(it.id, e)} onQuitar={() => quitar(it.id)} avisar={avisar} />
      ))}
    </>
  );
}

/** Marco 16:9 con la imagen: arrastrar mueve, el control acerca. Lo que se ve es lo que sale. */
function Editor({ item, onCambio, onQuitar, avisar }) {
  const { e, ancho: w, alto: h } = item;
  const [ocupado, setOcupado] = useState(false);
  const arrastre = useRef(null);
  const lim = zoomLimites(w, h);
  const out = tamanoSalida(e.s);
  const ext = item.esGif ? 'gif' : 'jpg';

  const zoom = (s) => onCambio(hacerZoom(e, Math.min(lim.max, Math.max(lim.min, s)), w, h));

  async function descargar() {
    setOcupado(true);
    try {
      const r = await exportar(item, e);
      const a = document.createElement('a');
      a.href = await leer(r.blob);
      a.download = r.nombre;
      a.click();
      avisar(`${r.nombre} · ${r.ancho}×${r.alto} · ${kb(r.blob.size)}`);
    } catch (err) {
      avisar(`${item.nombre}: ${err.message}`, 'danger');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Card>
      <div
        role="img"
        aria-label={`Encuadre de ${item.nombre}: arrastra para mover`}
        className="relative aspect-video overflow-hidden bg-[var(--space-bg)] touch-none select-none cursor-grab active:cursor-grabbing"
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId);
          arrastre.current = { px: ev.clientX, py: ev.clientY, e, k: SALIDA.ancho / ev.currentTarget.getBoundingClientRect().width };
        }}
        onPointerMove={(ev) => {
          const a = arrastre.current;
          if (a) onCambio(limitar({ s: a.e.s, x: a.e.x + (ev.clientX - a.px) * a.k, y: a.e.y + (ev.clientY - a.py) * a.k }, w, h));
        }}
        onPointerUp={() => (arrastre.current = null)}
        onPointerCancel={() => (arrastre.current = null)}
      >
        <img
          src={item.src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute max-w-none"
          style={{ width: `${((w * e.s) / SALIDA.ancho) * 100}%`, left: `${(e.x / SALIDA.ancho) * 100}%`, top: `${(e.y / SALIDA.alto) * 100}%` }}
        />
      </div>
      <div className="flex items-center gap-3 px-4 pt-3">
        <Button variant="ghost" size="icon-sm" aria-label="Alejar" onClick={() => zoom(e.s / 1.25)}>
          <ZoomOut size={ICON.pill} />
        </Button>
        {/* Control de zoom nativo: el kit no trae deslizador */}
        <input
          type="range"
          min={0}
          max={1000}
          value={zoomAControl(e.s, lim)}
          aria-label="Zoom"
          className="flex-1 accent-[var(--signal-info)]"
          onChange={(ev) => zoom(controlAZoom(Number(ev.target.value), lim))}
        />
        <Button variant="ghost" size="icon-sm" aria-label="Acercar" onClick={() => zoom(e.s * 1.25)}>
          <ZoomIn size={ICON.pill} />
        </Button>
      </div>
      <Row
        as="div"
        className="pl-4"
        title={`${item.nombre}_logo.${ext}`}
        subtitle={`${w}×${h} → ${out.ancho}×${out.alto} · ${item.esGif ? 'GIF animado' : 'JPG'}`}
        trailing={
          <div className="flex items-center gap-1">
            <Button size="sm" disabled={ocupado} onClick={descargar}>
              <Download size={ICON.pill} />
              {ocupado ? 'Creando…' : 'Descargar'}
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label={`Quitar ${item.nombre}`} onClick={onQuitar}>
              <X size={ICON.pill} />
            </Button>
          </div>
        }
      />
    </Card>
  );
}

function Guia({ avisar }) {
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(COMANDOS);
      avisar('Comandos copiados');
    } catch {
      avisar('No se pudo copiar', 'danger');
    }
  };

  return (
    <Panel>
      <ol className="flex flex-col gap-3">
        <Paso n={1} titulo="Prepara tu imagen">
          NitroSense solo acepta JPG o GIF de menos de 35 MB y de hasta el 40 % de tu pantalla ({LIMITE_TXT} en 2560×1440).
          Súbela en Convertir, encuádrala arrastrando y con el zoom, y descárgala. Los GIF siguen animados.
        </Paso>
        <Paso n={2} titulo="Aplícala en NitroSense">
          Personal Settings → System Boot Effect → ícono de imagen → elige el archivo y acepta. La laptop se reinicia sola.
        </Paso>
        <Paso n={3} titulo="¿Sigue saliendo el logo de Acer?">
          Tras instalar Windows desde cero, la partición EFI se llama “SYSTEM” y NitroSense solo copia el logo a una llamada
          “ESP”. Renómbrala en PowerShell como administrador (cambia S: si esa letra está ocupada) y vuelve a aplicar el logo.
          {/* Well p-3 12 + código r12 = 24 */}
          <pre className={cx('mt-3 rounded-[12px] p-3 font-mono text-xs whitespace-pre-wrap break-all', 'bg-[var(--ui-surface-btn)] border border-[var(--border-subtle)]', T2)}>
            {COMANDOS}
          </pre>
          <Button size="sm" className="mt-3" onClick={copiar}>
            <Copy size={ICON.pill} />
            Copiar comandos
          </Button>
        </Paso>
      </ol>
    </Panel>
  );
}

function Paso({ n, titulo, children }) {
  return (
    <li>
      <Well>
        <p className="text-sm font-semibold">
          {n}. {titulo}
        </p>
        <div className={cx('mt-1 text-sm', T2)}>{children}</div>
      </Well>
    </li>
  );
}
