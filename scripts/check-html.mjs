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
assert.match(html, /VERSION 4\.7/, 'The visible application version must match the V4.7 release');
assert.match(readFileSync('sw.js', 'utf8'), /prepa-physique-v47/, 'The PWA cache must be renewed for V4.7');
assert.match(script, /if\(!persistPendingAI\(\)\).*Stockage local saturé/s,
  'AI import results must be persisted before the source file is marked done');
assert.match(script, /window\.pendingAIImports\.splice\(pendingStart\)/,
  'Failed persistence must roll back only the current file results');
assert.match(script, /if\(!pendingSaved\)[\s\S]*db\.exercises=previous[\s\S]*window\.pendingAIImports=previousPending[\s\S]*Aucun exercice n’a été ajouté/,
  'AI validation must roll back the library and restore all pending sheets when pending persistence fails');
console.log('Prépa Physique Studio: static checks passed.');
