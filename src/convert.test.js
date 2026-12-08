import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encajar, tipoJpeg } from './convert.js';

test('encajar reduce hasta 1024×576 sin ampliar', () => {
  assert.deepEqual(encajar(1376, 768), { ancho: 1024, alto: 572 });
  assert.deepEqual(encajar(1135, 695), { ancho: 941, alto: 576 });
  assert.deepEqual(encajar(2560, 1440), { ancho: 1024, alto: 576 });
  assert.deepEqual(encajar(800, 400), { ancho: 800, alto: 400 });
  assert.deepEqual(encajar(4000, 1), { ancho: 1024, alto: 1 });
});

test('tipoJpeg distingue baseline, progresivo y no-JPEG', () => {
  // SOI + APP0 de 4 bytes + byte de relleno + SOFn
  const jpg = (sof) => Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xff, sof, 0x00, 0x02]);
  assert.equal(tipoJpeg(jpg(0xc0)), 'baseline');
  assert.equal(tipoJpeg(jpg(0xc2)), 'progresivo');
  assert.equal(tipoJpeg(jpg(0xc1)), 'otro');
  assert.equal(tipoJpeg(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])), null);
});
