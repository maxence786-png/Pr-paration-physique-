/* Extraction ZIP locale pour Prépa Physique Studio. */
(() => {
  'use strict';
  const MAX_ARCHIVE_BYTES=200*1024*1024, MAX_TOTAL_UNCOMPRESSED=400*1024*1024, MAX_FILES=500;
  const MAX_VIDEO_BYTES=150*1024*1024, MAX_PDF_BYTES=20*1024*1024, MAX_IMAGE_BYTES=15*1024*1024;
  const SUPPORTED=/\.(pdf|jpe?g|png|webp|gif|heic|heif|mp4|mov|webm|m4v|ogv|avi)$/i;
  const MIME={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',m4v:'video/mp4',ogv:'video/ogg',avi:'video/x-msvideo'};
  const $=id=>document.getElementById(id), u16=(v,o)=>v.getUint16(o,true), u32=(v,o)=>v.getUint32(o,true);
  function safePath(path){return String(path||'').replace(/\\/g,'/').split('/').filter(p=>p&&p!=='.'&&p!=='..').join('/')}
  async function inflateRaw(bytes){
    if(typeof DecompressionStream!=='function')throw Error('Ce navigateur ne prend pas en charge la décompression ZIP DEFLATE. Mets à jour Chrome ou utilise une archive ZIP non compressée.');
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function readZip(file,onFile){
    if(file.size>MAX_ARCHIVE_BYTES)throw Error(file.name+': archive supérieure à 200 Mo.');
    const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);let eocd=-1;
    for(let i=Math.max(0,bytes.length-65557);i<=bytes.length-22;i++)if(u32(view,i)===0x06054b50)eocd=i;
    if(eocd<0)throw Error(file.name+': structure ZIP invalide ou archive multi-volume.');
    if(u16(view,eocd+4)!==0||u16(view,eocd+6)!==0)throw Error(file.name+': archive ZIP multi-disque non prise en charge.');
    const count=u16(view,eocd+10),cdSize=u32(view,eocd+12),cdOffset=u32(view,eocd+16);
    if(count>MAX_FILES)throw Error(file.name+': plus de '+MAX_FILES+' entrées dans cette archive.');
    if(cdOffset+cdSize>bytes.length)throw Error(file.name+': répertoire central ZIP incomplet.');
    const decoder=new TextDecoder('utf-8');let offset=cdOffset,total=0,ignored=0,extracted=0;
    for(let n=0;n<count;n++){
      if(u32(view,offset)!==0x02014b50)throw Error(file.name+': entrée ZIP illisible.');
      const flags=u16(view,offset+8),method=u16(view,offset+10),compressed=u32(view,offset+20),expanded=u32(view,offset+24);
      const nameLen=u16(view,offset+28),extraLen=u16(view,offset+30),commentLen=u16(view,offset+32),localOffset=u32(view,offset+42);
      const rawName=decoder.decode(bytes.slice(offset+46,offset+46+nameLen)),path=safePath(rawName);
      offset+=46+nameLen+extraLen+commentLen;
      if(!path||rawName.endsWith('/')||path.startsWith('__MACOSX/')||path.split('/').some(p=>p.startsWith('.'))){ignored++;continue}
      if(!SUPPORTED.test(path)){ignored++;continue}
      if(flags&1)throw Error(path+': fichier chiffré par mot de passe non pris en charge.');
      if(method!==0&&method!==8)throw Error(path+': méthode de compression ZIP non prise en charge ('+method+').');
      const ext=path.split('.').pop().toLowerCase(),mime=MIME[ext],isVideo=mime.startsWith('video/'),limit=isVideo?MAX_VIDEO_BYTES:ext==='pdf'?MAX_PDF_BYTES:MAX_IMAGE_BYTES;
      if(expanded>limit)throw Error(path+': fichier décompressé trop volumineux (limite '+Math.round(limit/1048576)+' Mo).');
      total+=expanded;if(total>MAX_TOTAL_UNCOMPRESSED)throw Error(file.name+': contenu décompressé supérieur à 400 Mo.');
      if(u32(view,localOffset)!==0x04034b50)throw Error(path+': en-tête de fichier ZIP invalide.');
      const localName=u16(view,localOffset+26),localExtra=u16(view,localOffset+28),dataStart=localOffset+30+localName+localExtra,dataEnd=dataStart+compressed;
      if(dataEnd>bytes.length)throw Error(path+': données ZIP tronquées.');
      const packed=bytes.slice(dataStart,dataEnd),content=method===0?packed:await inflateRaw(packed);
      if(content.byteLength!==expanded)throw Error(path+': taille décompressée incohérente.');
      const result=new File([content],path.replace(/\//g,'__'),{type:mime,lastModified:file.lastModified||Date.now()});
      Object.defineProperty(result,'archivePath',{value:path,enumerable:false});await onFile(result);extracted++;
    }
    return {extracted,ignored,total};
  }
  window.importZipArchives=async function(){
    const input=$('zipFiles'),status=$('zipImportStatus'),button=document.querySelector('[onclick="importZipArchives()"]'),archives=[...(input?.files||[])];
    if(!archives.length){if(status)status.textContent='Sélectionne au moins un fichier ZIP.';return}
    if(typeof window.analyzeAIFiles!=='function'){if(status)status.textContent='Le module d’import classique n’est pas encore prêt. Recharge la page.';return}
    if(button)button.disabled=true;let extracted=0,ignored=0,total=0,added=0,skipped=0,errors=[],failed=[];
    try{
      for(let i=0;i<archives.length;i++){
        if(status)status.textContent='Lecture de '+archives[i].name+' ('+(i+1)+'/'+archives.length+')…';
        try{
          const result=await readZip(archives[i],async file=>{
            if((file.type==='application/pdf'||file.type.startsWith('image/'))&&typeof window.getAIKey==='function'&&!window.getAIKey()){failed.push(file.name+' : clé Gemini non configurée');return}
            const queued=await window.enqueueImportFiles([file]);added+=queued.added;skipped+=queued.skipped;failed.push(...queued.failed);
            if(status)status.textContent='Extraction et mise en file : '+(extracted+1)+' fichier(s) · '+Math.round((total+file.size)/1048576)+' Mo…';
          });
          extracted+=result.extracted;ignored+=result.ignored;total+=result.total;
        }catch(error){errors.push(error.message)}
      }
      if(!extracted)throw Error('Aucun PDF, image ou vidéo exploitable trouvé dans les archives. '+errors.join(' · '));
      if(input)input.value='';
      if(status)status.textContent=extracted+' fichier(s) extraits ('+Math.round(total/1048576)+' Mo), '+ignored+' élément(s) ignoré(s), '+added+' ajouté(s), '+skipped+' déjà présent(s), '+failed.length+' échec(s). Démarrage de la file persistante…';
      await window.renderAIQueueStatus('Import ZIP : '+added+' ajouté(s), '+failed.length+' échec(s)');
      const queue=await window.queueGetAll();if(queue.some(job=>job.status==='pending'))await window.processAIImportQueue();
      if(status)status.textContent='Import ZIP terminé : '+extracted+' fichier(s) extraits, '+added+' ajouté(s), '+skipped+' déjà présents, '+ignored+' ignoré(s), '+failed.length+' échec(s).'+(errors.length?' Archives en erreur : '+errors.join(' · '):'')+(failed.length?' Détails : '+failed.slice(0,4).join(' | '):'');
    }catch(error){if(status)status.textContent='Import ZIP interrompu : '+(error?.message||String(error))}
    finally{if(button)button.disabled=false}
  };
})();