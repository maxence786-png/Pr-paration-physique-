import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { deflateRawSync } from 'node:zlib';
import { File } from 'node:buffer';

const source = readFileSync('zip-import.js', 'utf8');
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xEDB88320 : 0);
  return c >>> 0;
});
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (const byte of buf) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function makeZip(items) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const item of items) {
    const name = Buffer.from(item.name);
    const plain = Buffer.from(item.data);
    const method = item.method || 0;
    const packed = method === 8 ? deflateRawSync(plain) : plain;
    const crc = (crc32(plain) ^ (item.badCrc ? 1 : 0)) >>> 0;
    const local = Buffer.alloc(30 + name.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc32(plain), 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(plain.length, 22);
    local.writeUInt16LE(name.length, 26);
    name.copy(local, 30);
    locals.push(local, packed);

    const central = Buffer.alloc(46 + name.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(plain.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    name.copy(central, 46);
    centrals.push(central);
    offset += local.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(items.length, 8);
  end.writeUInt16LE(items.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}
async function runArchive(items, cancelAfterFirst = false) {
  const stored = [];
  const memory = new Map();
  const elements = {
    zipFiles: { files: [], value: '' },
    zipImportStatus: { textContent: '' },
    zipPauseBtn: { disabled: true, textContent: '' },
    zipCancelBtn: { disabled: true },
    zipImportReport: { innerHTML: '', textContent: '' }
  };
  const window = {
    enqueueImportFiles: async files => {
      for (const file of files) stored.push({ name: file.name, path: file.archivePath });
      if (cancelAfterFirst && stored.length === 1) window.cancelZipImport();
      return { added: true };
    },
    queueGetAll: async () => [],
    renderAIQueueStatus: async () => {},
    processAIImportQueue: async () => {}
  };
  const localStorage = {
    getItem: key => memory.has(key) ? memory.get(key) : null,
    setItem: (key, value) => memory.set(key, String(value)),
    removeItem: key => memory.delete(key)
  };
  const context = {
    window, document: { getElementById: id => elements[id] || null },
    localStorage, File, Blob, Response, DecompressionStream, TextDecoder,
    Uint8Array, DataView, setTimeout, clearTimeout, console
  };
  runInNewContext(source, context);
  const zip = new File([makeZip(items)], 'fixture.zip', { type: 'application/zip', lastModified: 1234 });
  elements.zipFiles.files = [zip];
  await window.importZipArchives();
  const report = JSON.parse(memory.get('prepa-physique-zip-report-v2') || '[]');
  return { stored, report, status: elements.zipImportStatus.textContent };
}

const folders = await runArchive([
  { name: 'A/pompes.pdf', data: 'fiche A' },
  { name: 'B/pompes.pdf', data: 'fiche B', method: 8 }
]);
assert.equal(folders.stored.length, 2, 'Same basenames in separate folders must both be imported');
assert.notEqual(folders.stored[0].name, folders.stored[1].name, 'Archive paths must remain distinct in queue filenames');
assert.equal(folders.report.filter(x => x.status === 'ajouté').length, 2, 'Both valid entries must appear in the report');

const corrupt = await runArchive([{ name: 'bad.pdf', data: 'corrupted payload', badCrc: true }]);
assert.equal(corrupt.stored.length, 0, 'A CRC-invalid file must never be queued');
assert.equal(corrupt.report[0]?.status, 'échec', 'A CRC-invalid file must be reported as a failure');

const stopped = await runArchive([
  { name: 'first.pdf', data: 'first' },
  { name: 'second.pdf', data: 'second' },
  { name: 'third.pdf', data: 'third' }
], true);
assert.equal(stopped.stored.length, 1, 'Cancellation must finish the current file and stop before the next');
assert.equal(stopped.report.filter(x => x.status === 'annulé').length, 2, 'Every unprocessed entry must be explicitly reported as cancelled');
assert.match(stopped.status, /2 annulé\(s\)/, 'The final summary must count cancelled files');

console.log('ZIP integration checks passed: folder identity, DEFLATE, CRC rejection, cancellation and per-file reporting.');
