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
assert.match(html, /Prépa Physique Studio · V6\.32 ·/, 'The visible application version must match V6.32');
assert.match(readFileSync('sw.js', 'utf8'), /prepa-physique-v632/, 'The PWA cache must be renewed for V6.32');
assert.match(script, /if\(!await persistPendingAI\(\)\).*Stockage local saturé/s,
  'AI import results must be persisted before the source file is marked done');
assert.match(script, /if\(!await persistPendingAI\(\)\)\{window\.pendingAIImports=previous;throw Error/,
  'Failed persistence must restore the complete previous pending list');
assert.match(script, /if\(!pendingSaved\)[\s\S]*db\.exercises=previous[\s\S]*window\.pendingAIImports=previousPending[\s\S]*Aucun exercice n’a été ajouté/,
  'AI validation must roll back the library and restore all pending sheets when pending persistence fails');
console.log('Prépa Physique Studio: static checks passed.');
assert.match(script, /previous=window\.pendingAIImports\.slice\(\);window\.pendingAIImports=previous\.filter\(e=>e\.sourceJobKey!==job\.key\)/, 'Retrying an interrupted source must replace its prior pending results instead of duplicating them');
assert.match(script, /e\.sourceJobKey=job\.key/, 'Each AI result must retain its stable source job key');
assert.match(script, /const previous=window\.pendingAIImports\.slice\(\);window\.pendingAIImports=previous\.filter\(e=>e\.sourceJobKey!==job\.key\)[\s\S]*if\(!await persistPendingAI\(\)\)\{window\.pendingAIImports=previous;throw Error/, 'Failed concurrent persistence must restore the complete previous pending list');
assert.match(script, /const pendingPersisted=await persistPendingAI\(\);[\s\S]*!pendingPersisted\?'ATTENTION : sauvegarde/, 'Final persistence failures must remain visible and not be overwritten by completion status');

assert.match(script, /indexedDB\.open\('prepa-physique-media-v1',4\)/, 'Pending AI storage must use the upgraded IndexedDB schema');
assert.match(script, /createObjectStore\('pendingAI',\{keyPath:'key'\}\)/, 'The pending AI object store must be created');
assert.match(script, /async function initializePendingAI[\s\S]*saved&&Array\.isArray\(saved\.items\)/, 'Existing pending AI data must be migrated or loaded from IndexedDB');
assert.match(script, /async function savePendingAI[\s\S]*localStorage\.removeItem\(PENDING_IMPORT_KEY\)[\s\S]*PENDING_IMPORT_FALLBACK_KEY/, 'Legacy localStorage data may only be removed after the IndexedDB write and read-back');
assert.match(script, /PENDING_IMPORT_FALLBACK_KEY[\s\S]*initializePendingAI[\s\S]*!localStorage\.getItem\(PENDING_IMPORT_FALLBACK_KEY\)/, 'A newer local fallback must take precedence over a stale IndexedDB copy');
assert.match(script, /if\(!await persistPendingAI\(\)\)/, 'Queue processing must await durable pending-result persistence');
assert.match(script, /async function confirmAIImports\(\)[\s\S]*await pendingAIReady[\s\S]*await persistPendingAI\(\)/, 'AI validation must wait for migration and await persistence');

assert.match(script, /async function queuePut\(job\)[\s\S]*await idbRequest\('importQueue','readwrite',[\s\S]*await idbRequest\('importQueue','readonly',[\s\S]*saved\.status!==job\.status[\s\S]*Écriture de la file non confirmée/, 'Every import queue update must be read back and verified before being treated as durable');

assert.match(script, /clearQueueAfterPause=true/, 'Clearing the import queue after a pause must be deferred until the active file finishes');
assert.match(script, /retryErrorsAfterPause=true/, 'Retrying errors after a pause must be deferred until the active file finishes');
assert.match(script, /async function clearAIImportQueue\(\)[\s\S]*window\.pendingAIImports=\[\][\s\S]*persistPendingAI\(\)[\s\S]*Les exercices déjà enregistrés sont conservés/, 'Clearing the queue must also clear pending AI review results while preserving saved library exercises');
assert.match(script, /finally\{importQueueRunning=false;importQueuePaused=importPauseRequested;setImportButtons\(false\);if\(clearQueueAfterPause\)/, 'Deferred queue actions must run after the active import exits while preserving pause state');

assert.match(script, /function getImportMimeType\(file\)/, 'PDF and image MIME types must fall back to file extensions');
assert.match(script, /finish==='MAX_TOKENS'/, 'Truncated Gemini responses must be rejected');
assert.match(script, /if\(!mapped.length\)throw Error\('Aucun exercice exploitable détecté/, 'Empty or unusable AI extraction must not be marked as successful');
assert.match(script, /const video=isVideoFile\(file\),sheet=isSheetFile\(file\),mime=getImportMimeType\(file\)/, 'Queue validation must use normalized MIME types');
assert.match(script, /90000/, 'Gemini calls must have a bounded timeout');

assert.match(script, /blobExpected&&\(!blobSaved\|\|saved\.blob\.size!==job\.blob\.size/, 'Queued source blobs must be verified after IndexedDB writes');
assert.match(script, /La vidéo enregistrée ou son chemin source ne correspondent pas au fichier d’origine/, 'Video blobs and their archive paths must be read back and verified');
assert.match(script, /restauration de la vidéo précédente/i, 'Video storage failure must attempt rollback');
assert.match(script, /async function storeVideoAsset\(file,archivePath=''\)/, 'Video storage must accept the original ZIP path');
assert.match(script, /blob:file,archivePath:safeArchivePath/, 'Video archive paths must be persisted in IndexedDB with the video blob');
assert.match(script, /archivePath:String\(r\.archivePath\|\|''\)/, 'Video archive paths must be restored when rebuilding the local catalogue');
assert.match(script, /storeVideoAsset\(job\.blob,job\.archivePath\|\|''\)/, 'The queue must pass each ZIP video source path to durable storage');

assert.match(script, /async function processAIImportQueue\(\)[\s\S]*async function handleJob\(job\)[\s\S]*catch\(e\)\{errors\+\+;[\s\S]*return\}/, 'A failed per-file processing-state write must not stop later queue items');
assert.match(script, /Résultat de '\+job\.name\+' non confirmé dans la file/, 'Unconfirmed final queue writes must be reported while preserving recoverability');
assert.match(script, /processing=latest\.filter\(j=>j\.status==='processing'\)\.length/, 'The final queue summary must expose files requiring recovery');

assert.match(script, /async function recoverAIImportQueue\(\)[\s\S]*failed=\[\][\s\S]*Récupération partielle/, 'Queue recovery must isolate per-item write failures and report unresolved items');
assert.match(script, /async function retryAIImportErrors\(\)[\s\S]*failed=\[\][\s\S]*try\{await queuePut\(j\);n\+\+\}catch\(e\)/, 'Retrying errors must continue after an individual queue write failure');

assert.match(script, /function importFileKey\(file\)[\s\S]*getImportMimeType\(file\)/, 'Import deduplication keys must use normalized MIME types');
assert.match(script, /async function enqueueImportFiles\(files\)[\s\S]*failed=\[\][\s\S]*catch\(e\)\{failed\.push\(file\.name/, 'Bulk enqueue must isolate invalid or failed files and continue with the rest');
assert.match(script, /async function ensureImportStorage\(size,label\)[\s\S]*navigator\.storage\?\.estimate/, 'Import must check available local storage when the browser supports it');
assert.match(script, /await ensureImportStorage\(job\.size,job\.name\);const meta=await storeVideoAsset/, 'Video storage must check capacity before copying a queued video');
assert.match(script, /counts\.processing\+' en cours \/ à récupérer/, 'Queue status must expose processing items');
assert.match(script, /tentative.*cumulée/, 'Queue status must expose cumulative attempts');
assert.match(script, /r\.failed\.length[\s\S]*processAIImportQueue\(\)/, 'Successful files must continue processing even when other selected files fail');

assert.match(html, /Sélection multiple possible : ajoute plusieurs PDF et photos en une fois/, 'The import UI must explain multi-document selection and individual exercise review');
assert.match(script, /ne regroupe jamais plusieurs exercices dans une seule fiche/, 'AI extraction must request one distinct result per exercise');
assert.match(script, /sourceCounts=arr\.reduce/, 'The review screen must report exercise counts by source document');
assert.match(script, /Voir la fiche et modifier les détails/, 'The review screen must keep full exercise details collapsed until requested');
assert.match(script, /Tout cocher/, 'The review screen must support selecting all extracted exercises');
assert.match(script, /sourceDocs/, 'Original PDF and image sources must be retained for later preview');
assert.match(script, /await worker\(\)/, 'The import queue must process one document at a time to limit Gemini quota failures');

assert.match(script, /researchNeeded:x\.researchNeeded===true/, 'Image-only imports must trigger web research only when the visual analysis requests it');
assert.match(script, /googleSearch:\{\}/, 'Image-only research must use Gemini Google Search grounding');
assert.match(script, /researchSources=research\.sources/, 'Grounded web sources must be retained on the reviewed exercise');
assert.match(script, /Sources consultées/, 'The exercise review must display links to the web sources used');

assert.match(script, /cat:get\('cat','categorie','category','type','famille'\)/, 'AI category output must be mapped instead of silently defaulting to strength');
assert.match(script, /Ne déduis JAMAIS qu’un exercice est abdominal/, 'Visual classification must not confuse trunk stabilization with abdominal training');
assert.match(script, /Un étirement statique vise principalement l’allongement/, 'Image-only research must distinguish static stretching from core stability');
assert.match(script, /candidateId:e\.id\|\|String\(index\)/, 'Research results must be matched to the originating exercise, not only similar names');
assert.match(script, /classificationReason=match\.classificationReason/, 'The biomechanical classification rationale must be retained for review');
assert.match(script, /Justification de la catégorie/, 'The review card must show why an exercise was classified in its category');

assert.match(script, /CAS DE RÉFÉRENCE OBLIGATOIRE/, 'The legs-up-the-wall reference must be explicitly classified as stretch/recovery, not abs');
assert.match(script, /Jambes au mur/, 'The named legs-up-the-wall regression case must be preserved');
assert.match(script, /Ne classe jamais ce cas en Renforcement, Gainage ou abdominaux/, 'The legs-up-the-wall case must never be misclassified as strengthening or abs');
assert.match(script, /ne la copie pas dans la fiche d’exercice/, 'Timer text in a source image must not be copied into exercise prescription fields');


assert.match(script, /async function queueClearAndVerify\(\).*remaining\.length/s, 'Clearing the import queue must be verified by reading the store back');
assert.match(script, /clearQueueAfterPause=true;importPauseRequested=true/, 'Clear while processing must request a safe stop and then clear without requiring a separate pause');
assert.match(script, /Échec du vidage/, 'Queue clear failures must be visible to the user');

assert.match(script, /function enforceExerciseClassification[\s\S]*jambes\?aumur[\s\S]*e\.cat='Étirement'[\s\S]*e\.movementFamily='static_stretch'/, 'Known legs-up-the-wall variants must be deterministically classified as a static stretch after name normalization');
assert.match(script, /if\(clear\)\{clear\.disabled=false;clear\.removeAttribute\('aria-disabled'\)/, 'The clear-queue control must remain enabled and accessible while imports are running');

assert.match(script, /if\(clearQueueAfterPause\)[\s\S]*queueClearAndVerify\(\)[\s\S]*window\.pendingAIImports=\[\][\s\S]*persistPendingAI\(\)[\s\S]*File d’import et fiches IA en attente vidées/, 'Deferred queue clearing after an active import must also remove pending AI review cards');

assert.match(script, /function enforceExerciseClassification[\s\S]*staticstretch[\s\S]*mobilitydynamic[\s\S]*corestability[\s\S]*strengthening/, 'Classification must normalize common French and English category/family aliases into canonical categories');
assert.match(script, /e\.cat='Étirement';e\.movementFamily='static_stretch'/, 'Static stretch aliases must map to the canonical stretch category and movement family');

assert.match(script, /await worker\(\)/, 'Bulk AI import must process one document at a time to avoid concurrent Gemini quota failures');
assert.match(script, /Détail des fichiers en erreur/, 'The queue must show each failed source and a concise reason');
assert.match(script, /un document à la fois pour préserver le quota Gemini/, 'Import progress must accurately describe sequential processing');

assert.match(script, /importQueuePaused\?\'Reprendre l’analyse\'/, 'Paused imports must expose a clear resume action');
assert.match(script, /importQueuePaused=importPauseRequested/, 'Pause state must survive queue finalization until resumed');
assert.match(script, /async function pauseAIImportQueue\(\)\{if\(!importQueueRunning\)return/, 'Pause action must not strand the queue when it is already stopped');

assert.match(script, /async function resumeAIImportQueue\(\)[\s\S]*status==='pending'[\s\S]*processAIImportQueue\(\)/, 'The resume action must restart pending documents without re-enqueueing completed files');
assert.match(script, /run\.onclick=importQueuePaused\?resumeAIImportQueue:analyzeAIFiles/, 'The primary import control must invoke the explicit resume action after a pause');
assert.match(script, /finally\{importQueueRunning=false;importQueuePaused=importPauseRequested;setImportButtons\(false\)/, 'The paused state must survive completion of the active document and update the controls');


assert.match(script, /function mergeUniqueRows\(target,incoming,keyFns\)[\s\S]*seen\.add\(key\)/, 'Backup merge must deduplicate repeated entries within the imported file as well as against current data');
assert.match(script, /mergeUniqueRows\(next\.exercises,restored\.exercises/, 'Exercise backup merge must use the shared duplicate-safe merge helper');
assert.match(script, /if\(!saveDB\(\)\)\{db=previous;renderAll\(\)/, 'Failed backup persistence must roll back in-memory state');
assert.match(script, /async function clearAll\(\)[\s\S]*database\.transaction\(stores,'readwrite'\)[\s\S]*VIDEO_META_KEY[\s\S]*PENDING_IMPORT_KEY[\s\S]*prepaPhysiqueTeacherPinHash/, 'Full reset must clear IndexedDB media/import stores and local application settings');
assert.match(html, /Tout effacer \(données et médias\)/, 'The destructive reset control must describe its full scope');

assert.match(script, /function saveDB\(\)[\s\S]*localStorage\.getItem\(NEWKEY\)!==serialized[\s\S]*return true[\s\S]*return false/, 'saveDB must verify durable local persistence and report success or failure');
assert.match(script, /function pauseTimer\(\)[\s\S]*timerFlexMeta\.activeSeconds[\s\S]*timerFlexMeta\.activeSince=null/, 'Pausing a flexibility timer must accumulate active time and exclude paused time');
assert.match(script, /if\(timerFlexMeta&&!timerFlexMeta\.activeSince\)timerFlexMeta\.activeSince=Date\.now\(\)/, 'Resuming a flexibility timer must restart active-time measurement');
assert.match(script, /function resetTimer\(\)[\s\S]*activeSeconds=0[\s\S]*activeSince=null/, 'Resetting a flexibility timer must reset its elapsed-time measurement');
assert.match(script, /function finishTimer\(\)[\s\S]*durationSeconds:Math\.max\(0,Math\.round\(meta\.activeSeconds\|\|0\)\)[\s\S]*flexLogSaved=saveDB\(\)/, 'Completed flexibility sessions must save active duration and report persistence failures');
assert.match(script, /async function importEPSSubmissions\(event\)[\s\S]*localStorage\.setItem\(EPS_SUBMISSIONS_KEY,serialized\)[\s\S]*JSON\.parse\(localStorage\.getItem\(EPS_SUBMISSIONS_KEY\)/, 'EPS submission imports must read back and verify persisted results');
assert.match(script, /if\(!added\.every\(x=>ids\.has\(x\.submissionId\)\)\)throw Error/, 'EPS submission import must not report success unless every added submission is stored');
assert.match(script, /Suppression non confirmée[\s\S]*renderEPSSubmissions\(\)/, 'EPS submission deletion must verify storage and restore the previous snapshot on failure');
assert.ok(script.includes("alert(saved+' production(s) enregistrée(s) et vérifiée(s).'+"), 'EPS submission import feedback must report only verified saved records');

assert.match(script, /function saveEPSConfig\(\)[\s\S]*const previous=db\.epsConfigs\.slice\(\)[\s\S]*if\(!saveDB\(\)\)\{db\.epsConfigs=previous;renderAll\(\)/, 'EPS activity configuration must roll back and not report success when local persistence fails');

assert.match(script, /const previous=db\.exercises,previousPending=window\.pendingAIImports\.slice\(\),pendingRaw=localStorage\.getItem\(PENDING_IMPORT_KEY\),previousDbRaw=localStorage\.getItem\(NEWKEY\)/, 'Exercise import confirmation must snapshot the existing database before attempting a multi-store save');
assert.match(script, /if\(previousDbRaw===null\)localStorage\.removeItem\(NEWKEY\);else localStorage\.setItem\(NEWKEY,previousDbRaw\)/, 'A failed pending-import write must restore the previous database instead of deleting the existing local data');

assert.match(script, /function saveDB\(\)[\s\S]*previousRaw=localStorage\.getItem\(NEWKEY\)[\s\S]*localStorage\.getItem\(NEWKEY\)!==serialized[\s\S]*db=previousRaw===null\?loadDB\(\):normalize\(JSON\.parse\(previousRaw\)\)[\s\S]*return false/, 'Local database saves must be read-back verified and roll back to the last persisted snapshot on failure');
assert.match(script, /function saveExercise\(\)[\s\S]*if\(saveDB\(\)\)closeExercise\(\)/, 'Exercise editor must stay open when persistence fails');
assert.match(script, /function saveSession\(\)[\s\S]*if\(!saveDB\(\)\)return;draft=\[\]/, 'Session drafts and fields must remain intact when persistence fails');
assert.match(script, /function saveProgram\(\)[\s\S]*if\(saveDB\(\)\)resetProgramForm\(\)/, 'Program form must only reset after a successful save');
assert.match(script, /function savePerformance\(\)[\s\S]*if\(!saveDB\(\)\)return;\['logLoad'/, 'Performance fields must remain intact when persistence fails');
assert.match(script, /function saveFlexPathStage\(\)[\s\S]*if\(!saveDB\(\)\)return;document\.querySelectorAll\('\.flexPathPick'\)/, 'Flexibility path selections must remain checked when persistence fails');
assert.match(script, /function confirmImports\(\)[\s\S]*if\(!saveDB\(\)\)return;window\.pendingImports=\[\]/, 'Legacy import results must remain pending when persistence fails');
assert.match(script, /function saveResourceUrl\(\)[\s\S]*if\(!saveDB\(\)\)return;document\.getElementById\('resourceUrl'\)\.value=''/, 'Resource URL fields must remain intact when persistence fails');

assert.match(script, /function normalize\(x\)[\s\S]*videoId:e\.videoId\|\|''[\s\S]*videoName:e\.videoName\|\|''/, 'Exercise normalization must preserve local video associations and their display names across reloads');
assert.match(script, /function editExercise\(id\)[\s\S]*eVideoId:'videoId'/, 'Exercise editing must restore the saved local video selection');
assert.match(script, /data-video-id=.*?esc\(e\.videoId\)/, 'Exercise cards must retain the local video reference used by the video player');
assert.match(script, /async function storeVideoAsset\(file,archivePath=''\)[\s\S]*check\?\.blob[\s\S]*localStorage\.setItem\(VIDEO_META_KEY/, 'Local video import must verify the stored media blob before publishing its metadata');

assert.match(script, /function normalize\(x\)[\s\S]*exerciseIds=new Set\(\)[\s\S]*if\(!id\|\|exerciseIds\.has\(id\)\)id=uid\(\)[\s\S]*exerciseIds\.add\(id\)/, 'Exercise normalization must replace missing or duplicate library IDs so edit/delete actions cannot target multiple exercises');

assert.match(script, /mergeUniqueRows\(next\.exercises,restored\.exercises,\[e=>e\.id\]\)/, 'Backup merge must not discard distinct exercise records merely because their names match');
assert.match(script, /known=new Set\(db\.exercises\.map\(exerciseImportFingerprint\)\)/, 'Resource import must preserve different exercises that share a title');
assert.match(script, /fingerprints=new Set\(db\.exercises\.map\(exerciseImportFingerprint\)\)/, 'Import confirmation must use the same detailed fingerprint as its preview');

assert.ok(script.includes('function exerciseImportFingerprint(e)'), 'Exercise import identity must include meaningful exercise details, not only the title');
assert.ok(script.includes('known=new Set(db.exercises.map(exerciseImportFingerprint))'), 'Resource import must preserve different exercises that share a title');
assert.ok(script.includes('fingerprints=new Set(db.exercises.map(exerciseImportFingerprint))'), 'Import confirmation must use the same detailed fingerprint as its preview');

assert.match(script, /async function recoverAIImportQueue\(\)[\s\S]*hasRecoverable=q\.some\(j=>j\.status==='pending'\|\|j\.status==='processing'\);importQueuePaused=hasRecoverable;setImportButtons\(false\)/, 'Reload recovery must restore the resume action whenever queued work remains');
assert.match(script, /async function resumeAIImportQueue\(\)\{if\(importQueueRunning\)return;await pendingAIReady/, 'Resuming the queue must wait for pending AI data initialization');
assert.match(html, /Les vidéos sont stockées localement[\s\S]*sélectionne manuellement la vidéo/, 'Import guidance must explain explicit video association instead of promising name-based matching');

assert.match(script, /function itemFromExercise\(e\)[\s\S]*videoId:e\.videoId\|\|''[\s\S]*videoName:e\.videoName\|\|''/, 'New session items must snapshot their associated local video ID and name');
assert.match(script, /function viewSession\(id\)[\s\S]*Vidéo locale associée/, 'Saved session details must retain and display the associated local video name');

assert.match(script, /const fingerprints=new Set\(db\.exercises\.map\(exerciseImportFingerprint\)\)/, 'AI import confirmation must deduplicate by exercise fingerprint, not title alone');
assert.match(script, /known=new Set\(db\.exercises\.map\(exerciseImportFingerprint\)\)/, 'AI review duplicate hints must preserve distinct exercises with the same title');
assert.match(script, /fingerprints\.has\(fingerprint\)/, 'AI import confirmation must reject only matching exercise fingerprints');

assert.match(script, /sourceDocKey:e\.sourceDocKey\|\|e\.sourceJobKey\|\|''/, 'Exercise normalization must preserve the source document reference');
assert.match(script, /sourceDocKey:\(db\.exercises\.find\(x=>x\.id===id\)\|\|\{\}\)\.sourceDocKey/, 'Editing an exercise must preserve its source document reference');
assert.match(script, /Voir le document source/, 'The exercise library must expose its retained source document');
assert.match(script, /async function cleanupUnusedSourceDocs\(\)/, 'Unused source documents must be safely pruned');
assert.match(script, /queue\.forEach\(j=>\{if\(j\.kind!==\x27video\x27&&j\.key\)used\.add\(j\.key\)\}\)/, 'Source cleanup must preserve queued source documents');

assert.match(script, /async function reconcileVideoCatalog\(\)/, 'The video catalogue must be recoverable from IndexedDB media records');
assert.match(script, /idbRequest\('videos','readonly',st=>st\.getAll\(\)\)/, 'Video catalogue recovery must read actual stored video blobs');
assert.match(script, /reconcileVideoCatalog\(\)\.then\(\(\)=>\{renderVideoSelect\(\);renderExercises\(\)\}\)/, 'Video catalogue recovery must run on application startup');

assert.match(script, /then\(async\(\)=>\{renderAIImportReview\(\);await cleanupUnusedSourceDocs\(\);renderAIQueueStatus\(\)\}\)/, 'Unused source documents must be pruned after queue recovery on startup');
assert.match(script, /await cleanupUnusedSourceDocs\(\);await renderAIQueueStatus\('File et fiches en attente vidées'\)/, 'Clearing the AI queue must also prune unreferenced source documents');

assert.match(script, /mediaIncluded:false/, 'JSON backups must explicitly declare that media blobs are not included');
assert.match(script, /Vidéos locales détectées/, 'Backup export must warn the user about local media before downloading');
assert.match(script, /Fusionner uniquement les données structurées/, 'Merge restore must clearly warn that media are not imported');

const zipModule = readFileSync('zip-import.js', 'utf8');
new Function(zipModule);
assert.match(html, /id="zipFiles"/, 'ZIP archive picker must be present');
assert.match(html, /importZipArchives\(\)/, 'ZIP import action must be wired');
assert.match(html, /zip-import\.js/, 'ZIP extraction module must be loaded');
assert.match(zipModule, /DecompressionStream/, 'ZIP deflate extraction must use the browser native decompressor');
assert.match(zipModule, /file\.slice\(tailStart\)/, 'ZIP extraction must read only the ZIP directory tail, not the complete archive');
assert.match(zipModule, /file\.slice\(cdOffset,cdOffset\+cdSize\)/, 'ZIP central directory must be read independently');
assert.match(zipModule, /blob\.stream\(\)\.pipeThrough\(new DecompressionStream\('deflate-raw'\)\)/, 'ZIP deflate extraction must be streamed');
assert.match(zipModule, /MAX_TOTAL=8\*1024\*1024\*1024/, 'ZIP extraction must allow multi-gigabyte expanded content with a safety ceiling');
assert.match(zipModule, /crcBlob\(blob\)/, 'Every extracted ZIP file must pass CRC integrity verification');
assert.match(zipModule, /ranges\[i\]\.start<ranges\[i-1\]\.finish/, 'ZIP entries must be checked for overlapping data ranges');
assert.match(zipModule, /fileKey\(entry\.path,entry\.size,archive\.lastModified,entry\.mime\)/, 'Re-importing the same archive must resume by stable per-entry identity');
assert.match(zipModule, /Derniers résultats par fichier/, 'ZIP imports must expose a per-file result report');
assert.match(zipModule, /toggleZipPause|cancelZipImport/, 'ZIP extraction must be pausable and cancellable');
assert.doesNotMatch(zipModule, /file\.arrayBuffer\(\)/, 'The complete ZIP archive must never be loaded into memory');
assert.match(script, /archivePath:file\.archivePath\|\|''/, 'Queue records must preserve archive-relative paths');
assert.match(script, /file\.archivePath\|\|''\].join\('::'\)/, 'Queue fingerprints must distinguish identical filenames from different archive folders');
assert.doesNotMatch(script, /file\.size>150\*1024\*1024/, 'Large ZIP videos must not be blocked by the old 150 MB queue limit');
assert.match(script, /archiveVideoSuggestion/, 'ZIP video suggestions must be available during exercise review');
assert.match(script, /normalizeAssetStem\(String\(v\.archivePath\)\.split\('\/'\)\.pop\(\)\)===stem/, 'Video suggestions must require matching folder and file stem');

assert.match(zipModule, /cancelledCount\+\+/, 'Every remaining ZIP entry must be reported when extraction is cancelled');
assert.match(zipModule, /status:\x27annulé\x27/, 'Cancelled ZIP entries must have an explicit per-file outcome');
assert.match(zipModule, /persistedReports=0[\s\S]*flushReports=\(\)=>[\s\S]*saveReports\(allReports\.slice\(persistedReports\)\)/, 'ZIP report rows must be flushed progressively instead of waiting for the whole archive');
assert.match(zipModule, /await processEntry\(\{status:\x27ignoré\x27/, 'Ignored ZIP entries must be awaited so their report is not lost');
