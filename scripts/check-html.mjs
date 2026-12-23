import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const html = readFileSync('index.html', 'utf8');
const start = html.indexOf('<script>');
const end = html.lastIndexOf('</script>');
assert(start >= 0 && end > start, 'Inline application script is missing');
const script = html.slice(start + 8, end);
new Function(script);
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]));
const references = [...script.matchAll(/getElementById\('([^']+)'\)/g)].map(match => match[1]);
const missing = [...new Set(references.filter(id => !ids.has(id)))];
assert.deepEqual(missing, [], 'Some JavaScript element references have no matching HTML id');
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
assert.equal(manifest.name, 'Prépa Physique Studio');
assert(readFileSync('sw.js', 'utf8').includes('addEventListener'));
assert.match(html, /VERSION 4\.8/, 'The visible application version must match the V4.8 release');
assert.match(readFileSync('sw.js', 'utf8'), /prepa-physique-v48/, 'The PWA cache must be renewed for V4.8');
assert.match(script, /if\(!await persistPendingAI\(\)\).*Stockage local saturé/s,
  'AI import results must be persisted before the source file is marked done');
assert.match(script, /window\.pendingAIImports\.splice\(pendingStart\)/,
  'Failed persistence must roll back only the current file results');
assert.match(script, /if\(!pendingSaved\)[\s\S]*db\.exercises=previous[\s\S]*window\.pendingAIImports=previousPending[\s\S]*Aucun exercice n’a été ajouté/,
  'AI validation must roll back the library and restore all pending sheets when pending persistence fails');
console.log('Prépa Physique Studio: static checks passed.');

assert.match(script, /indexedDB\.open\('prepa-physique-media-v1',3\)/, 'Pending AI storage must use the upgraded IndexedDB schema');
assert.match(script, /createObjectStore\('pendingAI',\{keyPath:'key'\}\)/, 'The pending AI object store must be created');
assert.match(script, /async function initializePendingAI[\s\S]*saved&&Array\.isArray\(saved\.items\)/, 'Existing pending AI data must be migrated or loaded from IndexedDB');
assert.match(script, /async function savePendingAI[\s\S]*localStorage\.removeItem\(PENDING_IMPORT_KEY\)[\s\S]*PENDING_IMPORT_FALLBACK_KEY/, 'Legacy localStorage data may only be removed after the IndexedDB write and read-back');
assert.match(script, /PENDING_IMPORT_FALLBACK_KEY[\s\S]*initializePendingAI[\s\S]*!localStorage\.getItem\(PENDING_IMPORT_FALLBACK_KEY\)/, 'A newer local fallback must take precedence over a stale IndexedDB copy');
assert.match(script, /if\(!await persistPendingAI\(\)\)/, 'Queue processing must await durable pending-result persistence');
assert.match(script, /async function confirmAIImports\(\)[\s\S]*await pendingAIReady[\s\S]*await persistPendingAI\(\)/, 'AI validation must wait for migration and await persistence');
