import { test } from 'node:test';
import assert from 'node:assert/strict';
import { controlAZoom, hacerZoom, inicial, limitar, tamanoSalida, tipoJpeg, zoomAControl, zoomLimites } from './encuadre.js';

const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);

test('una imagen cuadrada empieza llenando el marco y centrada', () => {
  const e = inicial(1000, 1000);
  cerca(e.s, 1.024); // 1024 de ancho → 1024×1024, sobran 448 de alto
  cerca(e.x, 0);
  cerca(e.y, -224);
});

test('limitar no deja huecos si la imagen es más grande que el marco', () => {
  const e = limitar({ s: 1.024, x: 50, y: -999 }, 1000, 1000);
  cerca(e.x, 0);
  cerca(e.y, 576 - 1024);
});

test('limitar no deja salir una imagen más chica que el marco', () => {
  const s = zoomLimites(1000, 1000).min; // entera: 576×576
  const e = limitar({ s, x: 900, y: -5 }, 1000, 1000);
  cerca(e.x, 1024 - 576);
  cerca(e.y, 0);
});

test('hacerZoom mantiene el centro del marco', () => {
  const e = hacerZoom({ s: 1, x: -488, y: -212 }, 2, 2000, 1000);
  cerca(e.x, 512 - (512 + 488) * 2);
  cerca(e.y, 288 - (288 + 212) * 2);
});

test('tamanoSalida nunca amplía', () => {
  assert.deepEqual(tamanoSalida(0.5), { f: 1, ancho: 1024, alto: 576 });
  assert.deepEqual(tamanoSalida(2), { f: 0.5, ancho: 512, alto: 288 });
});

test('el control de zoom ida y vuelta', () => {
  const lim = zoomLimites(1376, 768);
  assert.equal(zoomAControl(lim.min, lim), 0);
  assert.equal(zoomAControl(lim.max, lim), 1000);
  const vuelta = controlAZoom(zoomAControl(lim.cubrir, lim), lim);
  assert.ok(Math.abs(vuelta / lim.cubrir - 1) < 0.005); // un paso del control como mucho
  assert.ok(Math.abs(controlAZoom(500, lim) - Math.sqrt(lim.min * lim.max)) < 1e-9);
});

test('tipoJpeg distingue baseline, progresivo y no-JPEG', () => {
  const jpg = (sof) => Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xff, sof, 0x00, 0x02]);
  assert.equal(tipoJpeg(jpg(0xc0)), 'baseline');
  assert.equal(tipoJpeg(jpg(0xc2)), 'progresivo');
  assert.equal(tipoJpeg(jpg(0xc1)), 'otro');
  assert.equal(tipoJpeg(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])), null);
});
