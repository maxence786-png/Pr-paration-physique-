/* Import ZIP fiabilisé : lecture par tranches, contrôle d'intégrité et reprise par réimport. */
(() => {
 'use strict';
 const MAX_ARCHIVE=0xFFFFFFFF,MAX_TOTAL=8*1024*1024*1024,MAX_ENTRIES=10000,MAX_DIRECTORY=64*1024*1024,MAX_VIDEO=4*1024*1024*1024;
 const TYPES={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',m4v:'video/mp4',ogv:'video/ogg',avi:'video/x-msvideo'};
 const SUPPORTED=/\.(pdf|jpe?g|png|webp|gif|heic|heif|mp4|mov|webm|m4v|ogv|avi)$/i;
 const $=id=>document.getElementById(id),u16=(v,o)=>v.getUint16(o,true),u32=(v,o)=>v.getUint32(o,true);
 let running=false,paused=false,cancelled=false;
 const reportKey='prepa-physique-zip-report-v2';
 function readReports(){try{const x=JSON.parse(localStorage.getItem(reportKey)||'[]');return Array.isArray(x)?x:[]}catch(_){return[]}}
 function saveReports(rows){try{const old=readReports(),next=[...old,...rows].slice(-500),serialized=JSON.stringify(next);localStorage.setItem(reportKey,serialized);if(localStorage.getItem(reportKey)!==serialized)throw Error('Vérification du rapport échouée');renderReports(next);return true}catch(_){const el=$('zipImportReport');if(el)el.textContent='Rapport non sauvegardé : stockage local indisponible. Les fichiers déjà enregistrés dans la file restent conservés.';return false}}
 function renderReports(rows=readReports()){const el=$('zipImportReport');if(!el)return;const last=rows.slice(-40).reverse();el.innerHTML=last.length?'<b>Derniers résultats par fichier</b><ul>'+last.map(x=>'<li><b>'+escapeText(x.status)+'</b> · '+escapeText(x.path||x.archive||'')+(x.detail?' — '+escapeText(x.detail):'')+'</li>').join('')+'</ul>':'Aucun résultat ZIP enregistré pour le moment.'}
 function escapeText(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 function safePath(path){const p=String(path||'').replace(/\\/g,'/');if(p.startsWith('/')||/^[a-z]:/i.test(p)||p.split('/').some(x=>x==='..'))throw Error('Chemin ZIP dangereux ou invalide : '+p);return p.split('/').filter(x=>x&&x!=='.').join('/')}
 const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xEDB88320:0);t[n]=c>>>0}return t})();
 function crcUpdate(crc,bytes){for(let i=0;i<bytes.length;i++)crc=(crc>>>8)^CRC_TABLE[(crc^bytes[i])&255];return crc>>>0}
 async function crcBlob(blob){let crc=0xFFFFFFFF,reader=blob.stream().getReader();try{while(true){const {done,value}=await reader.read();if(done)break;crc=crcUpdate(crc,value)}}finally{reader.releaseLock()}return (crc^0xFFFFFFFF)>>>0}
 async function inflate(blob){if(typeof DecompressionStream!=='function')throw Error('Décompression DEFLATE indisponible dans ce navigateur. Mets Chrome à jour.');return new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()}
 function makeName(path){return encodeURIComponent(path)}
 function fileKey(path,size,mtime,mime){return [makeName(path),size,mtime||0,mime,path].join('::')}
 function waitIfPaused(){return new Promise(resolve=>{const poll=()=>{if(cancelled||!paused)resolve();else setTimeout(poll,250)};poll()})}
 async function parseZip(file,processEntry,progress){
  if(file.size>MAX_ARCHIVE)throw Error('Archive supérieure à la limite ZIP32 (environ 4 Go). Les ZIP64 ne sont pas encore pris en charge.');
  const tailStart=Math.max(0,file.size-65557),tail=new Uint8Array(await file.slice(tailStart).arrayBuffer()),tv=new DataView(tail.buffer);let end=-1;
  for(let i=tail.length-22;i>=0;i--)if(u32(tv,i)===0x06054b50){end=i;break}
  if(end<0)throw Error('Fin ZIP introuvable : archive incomplète ou ZIP64 non pris en charge.');
  if(u16(tv,end+4)!==0||u16(tv,end+6)!==0)throw Error('Archive ZIP multi-volumes non prise en charge.');
  const count=u16(tv,end+10),cdSize=u32(tv,end+12),cdOffset=u32(tv,end+16);
  if(count===0xFFFF||cdSize===0xFFFFFFFF||cdOffset===0xFFFFFFFF)throw Error('Archive ZIP64 non prise en charge.');
  if(count>MAX_ENTRIES)throw Error('Archive trop complexe : plus de '+MAX_ENTRIES+' entrées.');
  if(cdSize>MAX_DIRECTORY)throw Error('Répertoire ZIP anormalement volumineux ; archive refusée pour protéger la mémoire.');
  if(cdOffset+cdSize>file.size||cdOffset<0)throw Error('Répertoire central ZIP incohérent.');
  const bytes=new Uint8Array(await file.slice(cdOffset,cdOffset+cdSize).arrayBuffer()),v=new DataView(bytes.buffer),decoder=new TextDecoder('utf-8',{fatal:false}),entries=[];let pos=0,total=0;
  for(let i=0;i<count;i++){
   if(pos+46>bytes.length||u32(v,pos)!==0x02014b50)throw Error('Répertoire central ZIP tronqué ou invalide à l’entrée '+(i+1)+'.');
   const flags=u16(v,pos+8),method=u16(v,pos+10),crc=u32(v,pos+16),packed=u32(v,pos+20),size=u32(v,pos+24),nl=u16(v,pos+28),xl=u16(v,pos+30),cl=u16(v,pos+32),local=u32(v,pos+42);
   if(pos+46+nl+xl+cl>bytes.length)throw Error('Métadonnées ZIP tronquées à l’entrée '+(i+1)+'.');
   const raw=decoder.decode(bytes.slice(pos+46,pos+46+nl));pos+=46+nl+xl+cl;
   if(raw.endsWith('/'))continue;
   let path;try{path=safePath(raw)}catch(e){entries.push({path:raw,ignored:true,error:e.message});continue}
   if(!path||path.startsWith('__MACOSX/')||path.split('/').some(x=>x.startsWith('.'))||!SUPPORTED.test(path)){entries.push({path,ignored:true});continue}
   if(flags&1)throw Error(path+' : fichier chiffré par mot de passe non pris en charge.');
   if(method!==0&&method!==8)throw Error(path+' : compression ZIP non prise en charge ('+method+').');
   const ext=path.split('.').pop().toLowerCase(),mime=TYPES[ext],video=mime.startsWith('video/'),limit=video?MAX_VIDEO:ext==='pdf'?20*1024*1024:15*1024*1024;
   if(size>limit)throw Error(path+' : fichier décompressé trop volumineux ('+(video?'4 Go':Math.round(limit/1048576)+' Mo')+').');
   total+=size;if(total>MAX_TOTAL)throw Error('Contenu décompressé supérieur à 8 Go : arrêt de sécurité.');
   if(local+30>cdOffset)throw Error(path+' : en-tête local hors de la zone de données.');
   const head=new Uint8Array(await file.slice(local,local+30).arrayBuffer()),lv=new DataView(head.buffer);
   if(u32(lv,0)!==0x04034b50)throw Error(path+' : signature d’en-tête local invalide.');
   const localFlags=u16(lv,6),localMethod=u16(lv,8),ln=u16(lv,26),le=u16(lv,28);
   if(localFlags!==flags||localMethod!==method)throw Error(path+' : en-têtes local et central incohérents.');
   const localName=new Uint8Array(await file.slice(local+30,local+30+ln).arrayBuffer());
   if(decoder.decode(localName)!==raw)throw Error(path+' : nom local différent du répertoire central.');
   const start=local+30+ln+le,finish=start+packed;
   if(finish>cdOffset||finish<start)throw Error(path+' : données chevauchantes ou hors archive.');
   entries.push({path,mime,video,method,crc,packed,size,start,finish});
  }
  const ranges=entries.filter(e=>!e.ignored).slice().sort((a,b)=>a.start-b.start);
  for(let i=1;i<ranges.length;i++)if(ranges[i].start<ranges[i-1].finish)throw Error('Archive refusée : chevauchement détecté entre '+ranges[i-1].path+' et '+ranges[i].path+'.');
  let extracted=0,ignored=entries.filter(e=>e.ignored).length,failed=0,skipped=0,added=0,processed=0,cancelledCount=0;
  for(let index=0;index<entries.length;index++){
   const entry=entries[index];
   if(cancelled){for(let rest=index;rest<entries.length;rest++){const pending=entries[rest];cancelledCount++;await processEntry({status:'annulé',path:pending.path,detail:'Non traité : arrêt demandé avant son passage.'});}break;}
   await waitIfPaused();
   if(cancelled){index--;continue;}
   if(entry.ignored){await processEntry({status:'ignoré',path:entry.path,detail:entry.error||'Format non pris en charge'});continue;}
   try{const r=await processEntry(entry,file);processed++;if(r==='ajouté')added++;else if(r==='déjà présent')skipped++;else if(r==='échec')failed++;else if(r==='ignoré')ignored++;else extracted++}
   catch(e){failed++;processEntry({status:'échec',path:entry.path,detail:e.message||String(e)})}
   if(progress)progress({processed,total:entries.length,path:entry.path,added,skipped,failed,ignored});
  }
  return {totalEntries:entries.length,processed,added,skipped,failed,ignored,cancelled:cancelledCount,expandedBytes:total};
 }
 async function processOne(entry,archive,known,archiveIndex){
  const key=fileKey(entry.path,entry.size,archive.lastModified,entry.mime),old=known.get(key);
  if(old&&old.status!=='error')return {status:'déjà présent',path:entry.path,detail:'déjà enregistré dans la file ou traité'};
  const packed=archive.slice(entry.start,entry.finish),blob=entry.method===0?packed:await inflate(packed);
  if(blob.size!==entry.size)throw Error('Taille décompressée incorrecte.');
  if(await crcBlob(blob)!==entry.crc)throw Error('Contrôle CRC échoué : fichier incomplet ou corrompu.');
  const file=new File([blob],makeName(entry.path),{type:entry.mime,lastModified:archive.lastModified||Date.now()});
  Object.defineProperty(file,'archivePath',{value:entry.path,enumerable:false});
  const result=await window.enqueueImportFiles([file]);
  if(result.failed?.length)throw Error(result.failed.join('; '));
  if(result.added){known.set(key,{status:'pending'});return {status:'ajouté',path:entry.path};}
  if(result.skipped)return {status:'déjà présent',path:entry.path};
  throw Error('Aucun résultat de mise en file retourné.');
 }
 window.toggleZipPause=function(){if(!running)return;paused=!paused;const b=$('zipPauseBtn');if(b)b.textContent=paused?'Reprendre l’extraction':'Mettre en pause';const s=$('zipImportStatus');if(s)s.textContent=paused?'Extraction en pause. Les fichiers déjà enregistrés sont conservés. Appuie sur Reprendre ou sélectionne à nouveau la même archive après interruption.':'Extraction reprise.'};
 window.cancelZipImport=function(){if(!running)return;cancelled=true;paused=false;const s=$('zipImportStatus');if(s)s.textContent='Arrêt demandé. Le fichier en cours sera terminé ; les fichiers déjà mis en file restent conservés.'};
 window.importZipArchives=async function(){
  if(running)return;const input=$('zipFiles'),status=$('zipImportStatus'),pauseBtn=$('zipPauseBtn'),cancelBtn=$('zipCancelBtn'),archives=[...(input?.files||[])];
  if(!archives.length){if(status)status.textContent='Sélectionne au moins une archive ZIP.';return}
  if(typeof window.enqueueImportFiles!=='function'){if(status)status.textContent='Module d’import non prêt. Recharge la page.';return}
  running=true;paused=false;cancelled=false;if(pauseBtn){pauseBtn.disabled=false;pauseBtn.textContent='Mettre en pause'}if(cancelBtn)cancelBtn.disabled=false;
  let aggregate={archives:archives.length,processed:0,added:0,skipped:0,failed:0,ignored:0,cancelled:0,expandedBytes:0},allReports=[],persistedReports=0;
  const flushReports=()=>{if(allReports.length>persistedReports&&saveReports(allReports.slice(persistedReports)))persistedReports=allReports.length;};
  try{
   for(let i=0;i<archives.length&&!cancelled;i++){
    const archive=archives[i];if(status)status.textContent='Lecture de '+archive.name+' ('+(i+1)+'/'+archives.length+')…';
    const queue=await window.queueGetAll(),known=new Map(queue.map(j=>[j.key,j]));
    const one=await parseZip(archive,async(entry,file)=>{
     if(entry.status){allReports.push({...entry,archive:archive.name});if(allReports.length-persistedReports>=5)flushReports();return entry.status}
     try{
      const r=await processOne(entry,file,known,i);allReports.push({...r,archive:archive.name});if(allReports.length-persistedReports>=5)flushReports();return r.status
     }catch(e){const r={status:'échec',path:entry.path,archive:archive.name,detail:e.message||String(e)};allReports.push(r);if(allReports.length-persistedReports>=5)flushReports();return 'échec'}
    },p=>{
     if(status)status.textContent='ZIP '+(i+1)+'/'+archives.length+' · '+p.processed+'/'+p.total+' éléments traités · '+p.added+' ajoutés · '+p.skipped+' déjà présents · '+p.failed+' échecs · '+p.path;
    });
    aggregate.processed+=one.processed;aggregate.added+=one.added;aggregate.skipped+=one.skipped;aggregate.failed+=one.failed;aggregate.ignored+=one.ignored;aggregate.cancelled+=one.cancelled;aggregate.expandedBytes+=one.expandedBytes;
   }
   flushReports();
   if(input)input.value='';
   const msg=(cancelled?'Extraction arrêtée':'Extraction terminée')+' : '+aggregate.added+' ajouté(s), '+aggregate.skipped+' déjà présent(s), '+aggregate.ignored+' ignoré(s), '+aggregate.failed+' échec(s), '+aggregate.cancelled+' annulé(s). '+Math.round(aggregate.expandedBytes/1048576)+' Mo décompressés. Les fichiers déjà mis en file sont conservés.';
   if(status)status.textContent=msg;
   await window.renderAIQueueStatus(msg);
   const q=await window.queueGetAll();if(q.some(j=>j.status==='pending'))await window.processAIImportQueue();
  }catch(e){flushReports();if(status)status.textContent='Import ZIP interrompu : '+(e.message||String(e))+'. Les fichiers déjà enregistrés sont conservés ; sélectionne à nouveau la même archive pour reprendre.'}
  finally{running=false;paused=false;cancelled=false;if(pauseBtn){pauseBtn.disabled=true;pauseBtn.textContent='Mettre en pause'}if(cancelBtn)cancelBtn.disabled=true}
 };
 renderReports();
})();