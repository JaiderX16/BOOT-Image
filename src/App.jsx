import { useRef, useState } from 'react';
import { BookOpen, Check, Copy, Download, ImagePlus, Moon, Sun, TriangleAlert, Upload } from 'lucide-react';
import { AppShell, Button, Card, IconButton, Panel, Row, SectionLabel, Toast, Well, ICON, T2, T3, cx } from './components/ui';
import { useTheme } from './use-theme';
import { convertir, LIMITE } from './convert.js';

const NAV = [
  { id: 'convertir', label: 'Convertir', icon: <ImagePlus size={ICON.dock} /> },
  { id: 'guia', label: 'Guía', icon: <BookOpen size={ICON.dock} /> },
];

const COMANDOS = ['mountvol S: /S', 'label S: ESP', 'New-Item -ItemType Directory -Force S:\\EFI\\OEM', 'mountvol S: /D'].join('\n');
const LIMITE_TXT = `${LIMITE.ancho}×${LIMITE.alto}`;
const kb = (n) => `${Math.max(1, Math.round(n / 1024))} KB`;

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [pagina, setPagina] = useState('convertir');
  const [resultados, setResultados] = useState([]);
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
        {pagina === 'convertir' ? (
          <Convertir resultados={resultados} setResultados={setResultados} avisar={avisar} />
        ) : (
          <Guia avisar={avisar} />
        )}
      </div>
      <Toast
        message={aviso?.texto}
        tone={aviso?.tono}
        icon={aviso?.tono === 'danger' ? <TriangleAlert size={ICON.pill} /> : <Check size={ICON.pill} />}
      />
    </AppShell>
  );
}

function Convertir({ resultados, setResultados, avisar }) {
  const entrada = useRef(null);
  const [ocupado, setOcupado] = useState(false);
  const [encima, setEncima] = useState(false);

  async function procesar(archivos) {
    if (!archivos.length) return;
    setOcupado(true);
    let hechos = 0;
    const fallos = [];
    for (const f of archivos) {
      try {
        const r = await convertir(f);
        setResultados((prev) => [{ id: crypto.randomUUID(), ...r }, ...prev]);
        hechos++;
      } catch (e) {
        fallos.push(`${f.name}: ${e.message || 'no se pudo leer la imagen'}`);
      }
    }
    setOcupado(false);
    // Los errores mandan sobre el aviso de éxito: las tarjetas convertidas ya se ven.
    if (fallos.length) avisar(fallos.length === 1 ? fallos[0] : `${fallos.length} archivos no se pudieron convertir`, 'danger');
    else if (hechos) avisar(hechos === 1 ? 'Imagen lista' : `${hechos} imágenes listas`);
  }

  const descargar = (r) => {
    const a = document.createElement('a');
    a.href = r.url;
    a.download = r.nombre;
    a.click();
  };

  return (
    <>
      <Panel
        aria-label="Subir imágenes"
        className={cx(encima && 'ring-2 ring-[var(--focus-ring)]')}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          procesar([...e.dataTransfer.files]);
        }}
      >
        <Well className="flex flex-col items-center gap-3 py-8 text-center">
          <span className={T3}>
            <ImagePlus size={ICON.button} />
          </span>
          <p className="text-sm font-semibold">Arrastra tus imágenes aquí</p>
          <p className={cx('text-xs', T3)}>PNG, JPG, WebP o GIF. Sale un JPG de hasta {LIMITE_TXT} con fondo negro.</p>
          <Button variant="primary" disabled={ocupado} onClick={() => entrada.current?.click()}>
            <Upload size={ICON.button} />
            {ocupado ? 'Convirtiendo…' : 'Elegir imágenes'}
          </Button>
          {/* Selector de archivos nativo, oculto: lo abre el botón de arriba */}
          <input
            ref={entrada}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const archivos = [...e.target.files];
              e.target.value = '';
              procesar(archivos);
            }}
          />
        </Well>
      </Panel>

      {resultados.length > 0 && <SectionLabel className="mt-2">Listas para NitroSense</SectionLabel>}
      {resultados.map((r) => (
        <Card key={r.id}>
          <div className="aspect-video grid place-items-center bg-[var(--space-bg)]">
            <img src={r.url} alt={`Vista previa de ${r.nombre}`} className="max-w-full max-h-full object-contain" />
          </div>
          <Row
            as="div"
            className="pl-4"
            title={r.nombre}
            subtitle={`${r.original.ancho}×${r.original.alto} → ${r.ancho}×${r.alto} · ${kb(r.bytes)} · JPG baseline`}
            trailing={
              <Button size="sm" onClick={() => descargar(r)}>
                <Download size={ICON.pill} />
                Descargar
              </Button>
            }
          />
        </Card>
      ))}
    </>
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
        <Paso n={1} titulo="Convierte tu imagen">
          NitroSense solo acepta JPG o GIF de menos de 35 MB y de hasta el 40 % de tu pantalla ({LIMITE_TXT} en 2560×1440).
          Súbela en Convertir y descarga el JPG.
        </Paso>
        <Paso n={2} titulo="Aplícala en NitroSense">
          Personal Settings → System Boot Effect → ícono de imagen → elige el JPG y acepta. La laptop se reinicia sola.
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
