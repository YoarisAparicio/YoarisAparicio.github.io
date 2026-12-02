
const K_NOTES='tesis.notas.v2', K_APP='tesis.aportes.v1', K_CHK='tesis.chk.v1';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
let notes=JSON.parse(localStorage.getItem(K_NOTES)||'[]');
let aportes=JSON.parse(localStorage.getItem(K_APP)||'[]');
let chk=JSON.parse(localStorage.getItem(K_CHK)||'[]');
const save={n:()=>localStorage.setItem(K_NOTES,JSON.stringify(notes)),
 a:()=>localStorage.setItem(K_APP,JSON.stringify(aportes)),
 c:()=>localStorage.setItem(K_CHK,JSON.stringify(chk))};

function hint(t){const h=$('#hint');h.textContent=t;h.classList.add('show');setTimeout(()=>h.classList.remove('show'),2400);}

/* ---------- panel generico ---------- */
function openPanel(id){$$('.panel').forEach(p=>p.classList.remove('open'));$('#'+id).classList.add('open');
 document.body.classList.add('panelopen');renderNotes();renderAportes();renderChk();renderDec();}
function closePanels(){$$('.panel').forEach(p=>p.classList.remove('open'));document.body.classList.remove('panelopen');}

/* ---------- anotaciones ---------- */
const list=$('#notelist');
function renderNotes(){
 list.innerHTML='';
 notes.forEach((n,idx)=>{
  const d=document.createElement('div'); d.className='item';
  d.innerHTML='<b>'+esc(n.ref)+'</b><br>'+esc(n.txt);
  const b=document.createElement('button'); b.className='x'; b.textContent='×';
  b.onclick=()=>{notes.splice(idx,1);save.n();renderNotes();};
  d.appendChild(b); list.appendChild(d);
 });
}
function refOf(el){
 let t=el.textContent.trim().slice(0,42).replace(/\s+/g,' ');
 let h=el.closest('h1,h2,h3');
 return (h?h.textContent.trim():'texto')+' — «'+t+'…»';
}
let editOn=false;
document.addEventListener('click',e=>{
 if(!editOn) return;
 const p=e.target.closest('p,li,td,h1,h2,h3,.pendiente'); if(!p) return;
 const sel=window.getSelection(); if(!sel||sel.isCollapsed) return;
 const txt=prompt('Anotación para este fragmento:\n'+refOf(p),'');
 if(txt){notes.push({ref:refOf(p),txt:txt,quote:sel.toString()});save.n();renderNotes();}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key==='Enter'){const s=window.getSelection();if(s&&!s.isCollapsed){e.preventDefault();document.dispatchEvent(new MouseEvent('click'));}}
});

/* ---------- aportes ---------- */
const alist=$('#aportelist');
function renderAportes(){
 alist.innerHTML='';
 aportes.forEach((a,idx)=>{
  const d=document.createElement('div'); d.className='item';
  d.innerHTML='<b>'+esc(a.seccion)+'</b> · '+esc(a.tipo)+'<br>'+esc(a.texto.slice(0,140))+
   (a.ref?'<br><i>'+esc(a.ref)+'</i>':'');
  const b=document.createElement('button'); b.className='x'; b.textContent='×';
  b.onclick=()=>{aportes.splice(idx,1);save.a();renderAportes();};
  d.appendChild(b); alist.appendChild(d);
 });
}
$('#add-aporte').onclick=()=>{
 const sec=$('#a-seccion').value, tipo=$('#a-tipo').value;
 const txt=$('#a-texto').value.trim(), ref=$('#a-ref').value.trim(), nota=$('#a-nota').value.trim();
 if(!txt){hint('Escribe el texto del aporte');return;}
 const id='A-'+String(aportes.length+1).padStart(3,'0');
 aportes.push({id:id,seccion:sec,tipo:tipo,texto:txt,ref:ref,nota:nota,fecha:new Date().toISOString().slice(0,10)});
 save.a();renderAportes();
 $('#a-texto').value='';$('#a-ref').value='';$('#a-nota').value='';
 hint('Aporte '+id+' añadido. Exporta cuando tengas varios.');
};
$('#exp-aportes').onclick=()=>{
 if(!aportes.length){hint('No hay aportes en la lista');return;}
 const d=new Date().toISOString().slice(0,10);
 let s='# Aportes al manuscrito — '+d+'\n\n';
 aportes.forEach(a=>{
  s+='## '+a.id+' · Sección: '+a.seccion+' · Tipo: '+a.tipo+'\n\n';
  s+='**Texto propuesto:**\n\n'+a.texto+'\n\n';
  if(a.ref) s+='**Referencia:** '+a.ref+'\n\n';
  if(a.nota) s+='**Nota:** '+a.nota+'\n\n';
 });
 s+='---\n*Registrado '+d+' desde el espacio de revisión.*\n';
 dl(s,'aportes_'+d+'.md','text/markdown');
};
$('#cop-aportes').onclick=()=>{
 if(!aportes.length){hint('No hay aportes en la lista');return;}
 const d=new Date().toISOString().slice(0,10);
 let s='# Aportes al manuscrito — '+d+'\n\n';
 aportes.forEach(a=>{s+='## '+a.id+' · Sección: '+a.seccion+' · Tipo: '+a.tipo+'\n\n**Texto propuesto:**\n\n'+a.texto+'\n\n'+(a.ref?'**Referencia:** '+a.ref+'\n\n':'')+(a.nota?'**Nota:** '+a.nota+'\n\n':'');});
 navigator.clipboard.writeText(s).then(()=>hint('Copiado al portapapeles'),()=>hint('Usa Exportar: no se pudo copiar'));
};
function dl(txt,name,mime){
 const b=new Blob([txt],{type:mime});const u=URL.createObjectURL(b);
 const a=document.createElement('a');a.href=u;a.download=name;a.click();
}

/* ---------- propuestas ---------- */
const K_DEC='tesis.decisiones.v1';
let dec=JSON.parse(localStorage.getItem(K_DEC)||'{}');
const saveDec=()=>localStorage.setItem(K_DEC,JSON.stringify(dec));
function renderDec(){
  $$('.prop').forEach(el=>{
    const id=el.dataset.id, e=dec[id]||el.dataset.estado||'pendiente';
    el.classList.remove('aprobada','rechazada');
    if(e!=='pendiente') el.classList.add(e);
    el.querySelector('.prop-estado').textContent=e;
    el.querySelectorAll('.pb').forEach(b=>b.classList.toggle('on', b.dataset.d===e));
  });
}
document.addEventListener('click',e=>{
  const pb=e.target.closest('.pb');
  if(pb){ const el=pb.closest('.prop'); dec[el.dataset.id]=pb.dataset.d; saveDec(); renderDec(); return; }
  const pf=e.target.closest('.pf');
  if(pf){
    $$('.pf').forEach(b=>b.classList.remove('on')); pf.classList.add('on');
    const f=pf.dataset.f;
    $$('.prop').forEach(el=>{
      const id=el.dataset.id, e=dec[id]||el.dataset.estado||'pendiente';
      let vis=true;
      if(f==='pendientes') vis=(e==='pendiente');
      else if(f==='aprobadas') vis=(e==='aprobada');
      else if(f==='rechazadas') vis=(e==='rechazada');
      else if(f==='cap') vis=!el.dataset.tipo.includes('auditoria');
      else if(f==='aud') vis=el.dataset.tipo.includes('auditoria');
      el.style.display=vis?'':'none';
    });
    return;
  }
});
$('#exp-dec').onclick=()=>{
  const props=$$('.prop');
  const decid=props.filter(el=> (dec[el.dataset.id]||el.dataset.estado||'pendiente')!=='pendiente');
  if(!decid.length){ hint('No hay decisiones todavia'); return; }
  const d=new Date().toISOString().slice(0,10);
  let s='# Decisiones sobre las propuestas — '+d+'\n\n';
  let na=0,nr=0;
  decid.forEach((el,k)=>{
    const id=el.dataset.id, e=dec[id]||el.dataset.estado;
    const txt=el.querySelector('.prop-raw').textContent.trim();
    const tit=el.dataset.titulo+' — '+el.querySelector('.prop-res').textContent.trim();
    s+='## A-'+String(k+1).padStart(3,'0')+' · Sección: '+id+' · Tipo: '+(e==='aprobada'?'aplicar propuesta':'rechazo')+'\n\n';
    if(e==='aprobada'){
      na++;
      s+='**Texto propuesto:**\n\n'+txt+'\n\n';
    } else {
      nr++;
      s+='**Texto propuesto:**\n\n(No se aplica. Propuesta rechazada por el autor.)\n\n';
    }
    s+='**Referencia:**\n\n'+tit+'\n\n';
    s+='**Nota:**\n\nDecision tomada en el espacio de revision el '+d+'. Propuesta '+id+'.\n\n';
  });
  s+='---\n'+na+' aprobada(s), '+nr+' rechazada(s).\n';
  dl(s,'decisiones_'+d+'.md','text/markdown');
  hint('Decisiones exportadas');
};

/* ---------- pendientes ---------- */
const clist=$('#chklist');
function renderChk(){
 clist.innerHTML='';
 chk.forEach((c,idx)=>{
  const d=document.createElement('div'); d.className='chk'+(c.done?' done':'');
  d.innerHTML='<input type="checkbox"'+(c.done?' checked':'')+'><span><b>'+esc(c.id)+'</b> '+esc(c.txt)+'</span>';
  d.querySelector('input').onchange=e=>{c.done=e.target.checked;save.c();renderChk();};
  clist.appendChild(d);
 });
}
$('#exp-chk').onclick=()=>{
 let s='# Control de pendientes y riesgos\n\n';
 chk.forEach(c=>{s+='- ['+(c.done?'x':' ')+'] **'+c.id+'** '+c.txt+'\n';});
 dl(s,'control_pendientes_'+new Date().toISOString().slice(0,10)+'.md','text/markdown');
 hint('Control exportado');
};

/* ---------- barra ---------- */
$('#btn-notes').onclick=()=>openPanel('p-notes');
$('#btn-aportes').onclick=()=>openPanel('p-aportes');
$('#btn-chk').onclick=()=>openPanel('p-chk');
$('#btn-entradas').onclick=()=>openPanel('p-entradas');
$('#btn-prop').onclick=()=>openPanel('p-prop');
$('#btn-pend').onclick=()=>{document.body.classList.toggle('solo-pendientes');$('#btn-pend').classList.toggle('on',document.body.classList.contains('solo-pendientes'));};
$('#btn-edit').onclick=()=>{editOn=!editOn;$('#btn-edit').classList.toggle('on',editOn);
 $('#main').contentEditable=editOn?'true':'false';
 hint(editOn?'Modo edición: selecciona un fragmento y pulsa Ctrl+Enter para anotar':'Modo edición desactivado');};
$('#btn-save').onclick=()=>{
 const doc=document.implementation.createHTMLDocument('Manuscrito editado');
 doc.body.innerHTML=$$('main>*').map(n=>n.outerHTML).join('\n');
 dl(String.fromCharCode(0xFEFF)+doc.documentElement.outerHTML,'Tesis_editada_'+new Date().toISOString().slice(0,10)+'.html','text/html');
 dl(doc,'Tesis_editada_'+new Date().toISOString().slice(0,10)+'.html','text/html');
};
$('#btn-reload').onclick=()=>{location.reload();};

/* ---------- buscador de palabras y frases ---------- */
function normTxt(s){
 return s.replace(/[áàäâãÁÀÄÂÃ]/g,'a').replace(/[éèëêÉÈËÊ]/g,'e')
         .replace(/[íìïîÍÌÏÎ]/g,'i').replace(/[óòöôõÓÒÖÔÕ]/g,'o')
         .replace(/[úùüûÚÙÜÛ]/g,'u').replace(/[ñÑ]/g,'n').replace(/[çÇ]/g,'c')
         .replace(/[ýÿÝŸ]/g,'y').toLowerCase();
}
var qmarcas=[];
function qlimpiar(){
 qmarcas.forEach(function(m){
   var p=m.parentNode;
   if(!p||!p.contains(m))return;
   p.replaceChild(document.createTextNode(m.__t),m);
 });
 qmarcas=[];
}
function qbuscar(q){
 var main=document.getElementById('main');
 qlimpiar();
 var cont=document.getElementById('qcount');
 if(!q||q.length<2){cont.textContent='';return 0;}
 var nq=normTxt(q);
 var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(nd){
   if(!nd.nodeValue||!nd.nodeValue.trim())return NodeFilter.FILTER_REJECT;
   var p=(nd.parentNode&&nd.parentNode.nodeName)||'';
   if(p==='SCRIPT'||p==='STYLE'||p==='MARK')return NodeFilter.FILTER_REJECT;
   return NodeFilter.FILTER_ACCEPT;}});
 var nodos=[]; while(w.nextNode())nodos.push(w.currentNode);
 var n=0;
 nodos.forEach(function(nd){
   var txt=nd.nodeValue, nt=normTxt(txt), frag=document.createDocumentFragment();
   var last=0, ini=nt.indexOf(nq);
   while(ini>=0){
     var fin=ini+nq.length;
     if(ini>last)frag.appendChild(document.createTextNode(txt.slice(last,ini)));
     var mk=document.createElement('mark'); mk.className='qmark'; mk.textContent=txt.slice(ini,fin);
     mk.__t=txt.slice(ini,fin); frag.appendChild(mk); qmarcas.push(mk);
     last=fin; n++;
     ini=nt.indexOf(nq,fin);
   }
   if(last<txt.length)frag.appendChild(document.createTextNode(txt.slice(last)));
   if(last>0){var p=nd.parentNode; p.replaceChild(frag,nd);}
 });
 cont.textContent=n?(n+' coincidencia'+(n===1?'':'s')):'sin coincidencias';
 return n;
}
var qidx=-1;
function qir(a){
 if(!qmarcas.length)return;
 qmarcas.forEach(function(m){m.classList.remove('on');});
 qidx=(qidx+a+qmarcas.length)%qmarcas.length;
 var m=qmarcas[qidx]; m.classList.add('on');
 m.scrollIntoView({behavior:'smooth',block:'center'});
 document.getElementById('qcount').textContent=(qidx+1)+' de '+qmarcas.length;
}
$('#btn-q').onclick=()=>{qidx=-1;qbuscar($('#qinput').value);};
$('#qinput').addEventListener('keydown',function(e){
 if(e.key==='Enter'){e.preventDefault();qidx=-1;qbuscar($('#qinput').value);if(qmarcas.length)qir(1);}
 if(e.key==='Escape'){qlimpiar();$('#qinput').value='';document.getElementById('qcount').textContent='';}
});
$('#btn-qnext').onclick=()=>qir(1);
$('#btn-qprev').onclick=()=>qir(-1);
$('#btn-qclear').onclick=()=>{qlimpiar();$('#qinput').value='';document.getElementById('qcount').textContent='';};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanels();});
renderNotes();renderAportes();renderChk();renderDec();

;

/* ---------- comentarios sobre el texto seleccionado ---------- */
var CFG={"autor": "Yoaris Aparicio", "whatsapp": "", "email": "", "telegram": "", "url": "https://yoarisaparicio.github.io/"};
var K_COM='tesis.comentarios.v1';
var coms=JSON.parse(localStorage.getItem(K_COM)||'[]');
var selCache=null;
var selPendiente=null;
var ultimoGuardado=null;

function comSave(){localStorage.setItem(K_COM,JSON.stringify(coms));}

function comSel(){
  var s=window.getSelection();
  if(!s||s.isCollapsed||!s.rangeCount) return null;
  var t=s.toString().replace(/\s+/g,' ').trim();
  if(t.length<3) return null;
  var n=s.anchorNode;
  var el=n?(n.nodeType===1?n:n.parentElement):null;
  if(!el||!el.closest('#main')) return null;
  // Apartado: el encabezado mas cercano que precede al texto en el orden
  // del documento (no un antepasado: el texto vive en parrafos, no en el
  // encabezado).
  var sec=null;
  if(el.tagName==='H2'||el.tagName==='H3'){ sec=el; }
  else{
    var hs=document.querySelectorAll('#main h2, #main h3');
    for(var i=0;i<hs.length;i++){
      if(hs[i].compareDocumentPosition(el)&4){ sec=hs[i]; }
      else { break; }
    }
  }
  var r={top:0,left:0,width:0,height:0};
  try{ r=s.getRangeAt(0).getBoundingClientRect(); }catch(e){}
  return {txt:t, sec: sec?{id:sec.id,tit:(sec.textContent||'').trim()}:null, r:r};
}

function comBubble(){
  var b=document.getElementById('selbubble');
  if(!b) return;
  var info=comSel();
  // Al tocar el boton el navegador puede borrar la seleccion. La ultima
  // seleccion valida se conserva, para que el panel siga con la cita.
  if(!info){ b.classList.remove('on'); return; }
  selCache=info;
  // En el computador el boton aparece junto al texto. En el telefono y la
  // tableta queda en la esquina inferior derecha, lejos de donde el
  // sistema abre su menu de copiar y pegar, que se superponia con el.
  var fine=!comEsTactil();
  b.classList.toggle('fine',!!fine);
  if(fine){
    var vh=window.innerHeight||0, vw=window.innerWidth||0;
    if(info.r.width===0 || info.r.bottom<0 || info.r.top>vh){ b.classList.remove('on'); return; }
    var w=b.offsetWidth||96;
    var top=info.r.top-40;
    if(top<8) top=info.r.bottom+8;
    if(top>vh-48) top=vh-48;
    var left=info.r.left+info.r.width/2-w/2;
    b.style.top=Math.max(8,top)+'px';
    b.style.left=Math.max(8,Math.min(left,vw-w-8))+'px';
    b.style.bottom='auto';
  } else {
    b.style.top=''; b.style.left=''; b.style.bottom='';
  }
  b.classList.add('on');
}
document.addEventListener('selectionchange',function(){ clearTimeout(window.__ct); window.__ct=setTimeout(comBubble,180); });
document.addEventListener('pointerup',function(){ setTimeout(comBubble,20); });
function comEsTactil(){
  // Un dispositivo con el dedo: o tiene pantalla tactil, o el puntero es
  // grueso y no hay raton.
  if(('ontouchstart' in window) || (navigator.maxTouchPoints||0) > 0){ return true; }
  return !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches
            && !window.matchMedia('(hover:hover)').matches);
}
document.addEventListener('scroll',function(){
  var b=document.getElementById('selbubble');
  if(b&&b.classList.contains('on')&&!comEsTactil()){ b.classList.remove('on'); }
},{passive:true});

function comRenderSel(){
  // Primero la seleccion capturada al pulsar el boton, luego la que sigue
  // viva y, si no hay ninguna, la ultima que se guardo.
  var info=selPendiente||comSel()||selCache;
  selCache=info;
  var q=document.getElementById('com-sel');
  if(!q) return;
  q.textContent='';
  if(info){
    var a=document.createElement('span'); a.className='com-quote'; a.textContent='«'+info.txt+'»'; q.appendChild(a);
    if(info.sec){ var b=document.createElement('span'); b.className='com-sec'; b.textContent='Sección: '+info.sec.tit; q.appendChild(b); }
  } else {
    var e=document.createElement('em'); e.className='com-vacio';
    e.textContent='Ningún texto seleccionado. Seleccione un fragmento del manuscrito y vuelva a pulsar «Comentar».';
    q.appendChild(e);
  }
}

function comOpen(){
  var b=document.getElementById('selbubble');
  if(b){ b.classList.remove('on'); }
  comRenderSel();
  renderComs();
  openPanel('p-com');
}

function comMsg(c){
  var base=(CFG.url||location.href).split('#')[0];
  var anc=c.sec?(base+'#'+c.sec.id):base;
  var s='Comentario sobre el manuscrito de tesis — Pterocarpus officinalis\n';
  if(CFG.autor) s+='Para: '+CFG.autor+'\n';
  if(c.sec) s+='Sección: '+c.sec.tit+'\n';
  s+='\nTexto seleccionado:\n«'+c.txt+'»\n\n';
  s+='Comentario: '+(c.com||'(sin comentario)')+'\n';
  if(c.nom) s+='Enviado por: '+c.nom+'\n';
  s+='\nEnlace al apartado: '+anc+'\n';
  return {msg:s,url:anc};
}

function comActual(){
  var info=selPendiente||comSel()||selCache;
  return {
    info: info,
    txt: (document.getElementById('com-texto').value||'').trim(),
    nom: (document.getElementById('com-nombre').value||'').trim()
  };
}

function comGuardar(){
  var a=comActual();
  if(!a.info){ hint('Seleccione primero un fragmento del manuscrito.'); return null; }
  var c={sec:a.info.sec,txt:a.info.txt,com:a.txt,nom:a.nom,fecha:new Date().toISOString()};
  coms.unshift(c); comSave();
  ultimoGuardado=c;
  document.getElementById('com-texto').value='';
  renderComs();
  return c;
}

function comBotonGuardar(){
  var a=comActual();
  if(!a.info){ hint('Seleccione primero un fragmento del manuscrito.'); return; }
  if(!a.txt){ hint('Escriba su comentario antes de guardarlo.'); return; }
  if(comGuardar()){ hint('Comentario guardado. Lo puede enviar ahora o al final, todos juntos.'); }
}

function comCopiarMsg(t, etiqueta){
  var aviso=etiqueta||'Comentario copiado.';
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){hint(aviso);},function(){hint('No se pudo copiar: use Compartir.');});
  } else { hint('Su navegador no permite copiar: use Compartir.'); }
}

function comEnviar(c){
  var m=comMsg(c);
  if(navigator.share){
    try{
      navigator.share({title:'Comentario — tesis de maestría',text:m.msg}).then(function(){}, function(err){
        if(err && err.name==='AbortError'){ return; }
        comCopiarMsg(m.msg, 'No se pudo compartir: el comentario quedo copiado.');
      });
      return;
    }catch(e){}
  }
  comCopiarMsg(m.msg);
}

function comShare(){
  var a=comActual();
  if(!a.info){ hint('Seleccione primero un fragmento del manuscrito.'); return; }
  var c;
  if(a.txt){ c=comGuardar(); }
  else if(ultimoGuardado){ c=ultimoGuardado; }
  else { c={sec:a.info.sec,txt:a.info.txt,com:'',nom:a.nom}; }
  if(!c) return;
  var m=comMsg(c);
  if(navigator.share){
    navigator.share({title:'Comentario — tesis de maestría',text:m.msg}).then(function(){}, function(err){
      if(err && err.name==='AbortError'){ return; }
      comCopiarMsg(m.msg, 'No se pudo compartir: el comentario quedo copiado.');
    });
  } else { comCopiarMsg(m.msg); }
}
function comTG(){
  var c=comGuardar(); if(!c) return;
  var m=comMsg(c);
  window.open('https://t.me/share/url?url='+encodeURIComponent(m.url)+'&text='+encodeURIComponent(m.msg),'_blank');
}
function comCopiar(){
  var a=comActual();
  if(!a.info){ hint('Seleccione primero un fragmento del manuscrito.'); return; }
  if(!a.txt){ hint('Escriba su comentario antes de copiarlo.'); return; }
  var c=comGuardar(); if(!c) return;
  comCopiarMsg(comMsg(c).msg);
}

function comMdNombre(){ return 'comentarios_'+new Date().toISOString().slice(0,10)+'.md'; }

function comMsgGrupo(){
  var base=(CFG.url||location.href).split('#')[0];
  var d=new Date();
  var s='# Comentarios sobre el manuscrito de tesis\n\n';
  s+='- Manifiesto: Tesis de maestría, Pterocarpus officinalis (Universidad de Panamá)\n';
  s+='- Sitio: '+base+'\n';
  s+='- Fecha: '+d.toISOString().slice(0,10)+'\n';
  var nombres={}, n=[];
  coms.forEach(function(c){ if(c.nom && !nombres[c.nom]){ nombres[c.nom]=1; n.push(c.nom); } });
  if(n.length) s+='- Lector: '+n.join(', ')+'\n';
  s+='- Comentarios: '+coms.length+'\n\n';
  coms.slice().reverse().forEach(function(c,i){
    s+='## Comentario '+(i+1)+(c.sec?(' — Sección: '+c.sec.tit):'')+'\n\n';
    s+='**Texto seleccionado:**\n\n> '+String(c.txt).replace(/\n/g,'\n> ')+'\n\n';
    s+='**Comentario:**\n\n'+(c.com||'(sin comentario)')+'\n\n';
    if(c.nom) s+='**Enviado por:** '+c.nom+'\n\n';
    s+='**Enlace:** '+(c.sec?(base+'#'+c.sec.id):base)+'\n\n---\n\n';
  });
  return s;
}

function comCompartirTexto(txt){
  // Compartir como texto. Si el lector cancela, no se hace nada; si el
  // sistema falla, se copia, para que el comentario nunca se pierda.
  if(navigator.share){
    navigator.share({title:'Comentarios — tesis de maestría', text:txt}).then(function(){}, function(err){
      if(err && err.name==='AbortError'){ return; }
      comCopiarMsg(txt, 'No se pudo compartir: el grupo quedo copiado.');
    });
  } else { comCopiarMsg(txt); }
}

function comShareMd(){
  if(!coms.length){ hint('Todavía no hay comentarios guardados.'); return; }
  var txt=comMsgGrupo(), nombre=comMdNombre();
  if(navigator.share){
    // Primero como archivo .md. Hay navegadores que anuncian que pueden
    // compartir el archivo y despues lo rechazan, y hay telefonos que no
    // aceptan ese tipo de archivo: en ambos casos se pasa a compartir el
    // texto y, en su defecto, a copiarlo.
    var tipos=['text/markdown','text/plain'];
    for(var i=0;i<tipos.length;i++){
      try{
        var f=new File([txt], nombre, {type:tipos[i]});
        if(navigator.canShare && navigator.canShare({files:[f]})){
          navigator.share({files:[f], title:'Comentarios — tesis de maestría'}).then(function(){}, function(err){
            if(err && err.name==='AbortError'){ return; }
            comCompartirTexto(txt);
          });
          return;
        }
      }catch(e){}
    }
  }
  comCompartirTexto(txt);
}

function comCopiarMd(){
  if(!coms.length){ hint('Todavía no hay comentarios guardados.'); return; }
  comCopiarMsg(comMsgGrupo(), 'Grupo de comentarios copiado.');
}

function renderComs(){
  var L=document.getElementById('com-lista'); if(!L) return;
  L.textContent='';
  var h=document.createElement('h3');
  h.textContent='Comentarios guardados en este dispositivo ('+coms.length+')';
  L.appendChild(h);
  if(coms.length){
    var p0=document.createElement('p'); p0.className='com-nota';
    p0.textContent='Se pueden enviar uno a uno o todos juntos, como un solo archivo .md, con los botones de abajo.';
    L.appendChild(p0);
  }
  if(!coms.length){
    var e=document.createElement('p'); e.className='com-nota'; e.textContent='Todavía no hay comentarios guardados.'; L.appendChild(e);
    return;
  }
  coms.forEach(function(c,i){
    var d=document.createElement('div'); d.className='com-item';
    var q=document.createElement('div'); q.className='com-quote'; q.textContent='«'+c.txt+'»'; d.appendChild(q);
    var m=document.createElement('div'); m.className='com-sec';
    m.textContent=(c.sec?c.sec.tit+' — ':'')+(c.com||'sin comentario'); d.appendChild(m);
    var b1=document.createElement('button'); b1.textContent='Compartir'; b1.onclick=function(){ comEnviar(c); }; d.appendChild(b1);
    var x=document.createElement('button'); x.className='x'; x.textContent='×';
    x.onclick=function(){ coms.splice(i,1); comSave(); renderComs(); };
    d.appendChild(x);
    L.appendChild(d);
  });
}

(function(){
  var b=document.getElementById('btn-com'); if(b) b.onclick=comOpen;
  var sb=document.getElementById('selbubble');
  if(sb){
    sb.addEventListener('mousedown',function(e){ e.preventDefault(); });
    // Se captura la seleccion en el momento de pulsar, antes de que el
    // navegador la borre al mover el foco al panel.
    sb.addEventListener('pointerdown',function(){ selPendiente=comSel(); },true);
    // En el telefono no se cancela el touchstart: cancelarlo impediria que
    // el navegador generara el clic. La seleccion ya esta guardada en
    // selCache, de modo que el gesto no la pierde.
    sb.onclick=comOpen;
  }
  var map={'com-share':comShare,'com-guardar':comBotonGuardar,'com-copiar':comCopiar,
           'com-share-md':comShareMd,'com-copiar-md':comCopiarMd};
  Object.keys(map).forEach(function(k){ var e=document.getElementById(k); if(e) e.onclick=map[k]; });
})();

function expNotes(){
 var d=new Date().toISOString().slice(0,10);
 var s='# Aportes al manuscrito — '+d+'\n\n';
 notes.forEach(function(n,i){
  var id='A-'+String(i+1).padStart(3,'0');
  var sec=n.ref.split(' — ')[0];
  s+='## '+id+' · Sección: '+sec+' · Tipo: anotación\n\n';
  s+='**Texto propuesto:**\n\n'+n.txt+'\n\n';
  s+='**Referencia:**\n\n> '+n.quote+'\n\n';
  s+='**Nota:**\n\nAnotación de revisión. El fragmento citado es el punto de anclaje: aplicar la indicación sobre él.\n\n';
 });
 dl(s,'anotaciones_'+d+'.md','text/markdown');
}
(function initChk(){
 var P=[["P-01", "\u00cdndices: \u00edndice general, de tablas y de figuras con paginaci\u00f3n real", "Se resuelve en la conversi\u00f3n final"], ["P-11", "Anexo B: registro fotogr\u00e1fico con fecha, lugar y referencia", "PENDIENTE DEL AUTOR: un solo conjunto de fotos del trabajo de campo, sin correspondencia con los nueve sitios de muestreo; la columna \u00abFoto\u00bb de la Tabla 13 se elimin\u00f3 por esa raz\u00f3n"]], R=[["R-1", "La calibraci\u00f3n de la segunda selecci\u00f3n se ajust\u00f3 sobre la propia escena de validaci\u00f3n", "Alta", "Declarado como limitaci\u00f3n en \u00a73.9 y \u00a74.6; queda a criterio del asesor o el jurado"], ["R-5", "El reglamento especial (10-26 del 17-jul-2026) no est\u00e1 disponible", "Media", "Se conserv\u00f3 el Reglamento General de Postgrado (G.O. 30258-B) como referencia"], ["R-6", "18 archivos en cero bytes, incluidas las bit\u00e1coras de campo", "Media", "Reconstrucci\u00f3n desde el historial"], ["R-7", "Sistema de citaci\u00f3n de la unidad acad\u00e9mica sin confirmar", "Media", "Preguntar a la coordinaci\u00f3n; APA 7 es el supuesto de trabajo"], ["R-8", "Requisito de publicaci\u00f3n del art. 16.e sin calendarizar", "Media", "Confirmar con la coordinaci\u00f3n"], ["R-9", "N\u00famero de p\u00e1ginas exigido por el programa sin confirmar", "Baja", "Preguntar"]];
 var prev=JSON.parse(localStorage.getItem('tesis.chk.v1')||'[]');
 var pm={}; prev.forEach(function(x){pm[x.id]=x.done;});
 chk=P.map(function(x){return {id:x[0],txt:x[1],done:!!pm[x[0]]};}).concat(
       R.map(function(x){return {id:x[0],txt:x[1]+' ('+x[2]+')',done:!!pm[x[0]]};}));
 save.c(); renderChk();
})();


/* ---------- cargador de las piezas del sitio ---------- */
(function(){
  function figuras(){
    var m=window.FIG_MANIFEST||{};
    var ims=document.querySelectorAll('img[data-b64]');
    for(var i=0;i<ims.length;i++){
      (function(im){
        var fs=m[im.getAttribute('data-b64')]||[];
        Promise.all(fs.map(function(f){return fetch(f).then(function(r){return r.text();});}))
          .then(function(ps){ im.src='data:image/jpeg;base64,'+ps.join('').replace(/\s+/g,''); });
      })(ims[i]);
    }
  }
  window.__regenerarFiguras=figuras;
  function cuerpo(){
    var n=window.PARTES||0, tareas=[];
    for(var i=1;i<=n;i++){
      tareas.push(fetch('manuscrito-'+String(i).padStart(2,'0')+'.html').then(function(r){return r.text();}));
    }
    Promise.all(tareas).then(function(ls){
      var c=document.getElementById('cuerpo');
      if(c) c.innerHTML=ls.join('');
      figuras();
      if(typeof window.__comDespuesDeCargar==='function'){ window.__comDespuesDeCargar(); }
      window.__manuscritoOriginal=document.getElementById('main').cloneNode(true);
      if(typeof window.__trasCargarManuscrito==='function'){ window.__trasCargarManuscrito(); }
    });
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',cuerpo); }
  else { cuerpo(); }
})();

/* ---------- edicion guardada en el navegador ---------- */
const K_EDIT='tesis.edicion.v1';

function huella(txt){
  var h=5381;
  for(var i=0;i<txt.length;i++){ h=((h<<5)+h)+txt.charCodeAt(i); h=h&0xffffffff; }
  return h.toString(16)+'-'+txt.length;
}

function manuscritoOriginal(){
  return window.__manuscritoOriginal ? window.__manuscritoOriginal.textContent : '';
}

function manuscritoParaGuardar(){
  var c=document.getElementById('main').cloneNode(true);
  c.querySelectorAll('img').forEach(function(im){
    if(im.getAttribute('data-b64')) im.removeAttribute('src');
  });
  return c.innerHTML;
}

function edicionGuardada(){
  try{ return JSON.parse(localStorage.getItem(K_EDIT)||'null'); }catch(e){ return null; }
}

function guardarEdicion(avisar){
  try{
    localStorage.setItem(K_EDIT, JSON.stringify({
      fecha:new Date().toISOString(),
      huella:huella(manuscritoOriginal()),
      html:manuscritoParaGuardar()
    }));
    if(avisar!==false) hint('Edicion guardada en este navegador');
  }catch(e){ hint('Este navegador no permite guardar la edicion'); }
}

function borrarEdicion(){ try{ localStorage.removeItem(K_EDIT); }catch(e){} }

function restaurarEdicion(){
  var e=edicionGuardada();
  if(!e) return false;
  document.getElementById('main').innerHTML=e.html;
  if(typeof window.__regenerarFiguras==='function') window.__regenerarFiguras();
  var b=document.getElementById('aviso-edicion');
  if(b) b.remove();
  hint('Edicion restaurada');
  return true;
}

function avisoEdicion(){
  var e=edicionGuardada();
  if(!e) return;
  var cambia=(e.huella && e.huella!==huella(document.getElementById('main').textContent));
  var b=document.createElement('div');
  b.id='aviso-edicion';
  b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:80;background:#fdf1ea;border-top:1px solid #e2c9bb;padding:.6rem .9rem;font-size:.85rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap';
  var cuando=new Date(e.fecha).toLocaleString('es-PA');
  b.innerHTML='<b>Hay una edicion guardada en este navegador</b><span>('+esc(cuando)+')</span>'+
    (cambia?'<span style="color:#b4451f">El texto publicado cambio despues de esa edicion: revisa antes de usarla.</span>':'')+
    '<button id="btn-restaurar">Restaurar</button><button id="btn-descartar">Descartar</button>';
  document.body.appendChild(b);
  b.querySelector('#btn-restaurar').onclick=restaurarEdicion;
  b.querySelector('#btn-descartar').onclick=function(){borrarEdicion();b.remove();};
}

window.__trasCargarManuscrito=function(){ avisoEdicion(); };

(function(){
  var b=document.getElementById('btn-save');
  if(b && !document.getElementById('btn-guardar')){
    var n=document.createElement('button');
    n.id='btn-guardar';
    n.textContent='Guardar';
    n.title='Guarda la edicion en este navegador, para no perderla al recargar';
    n.onclick=function(){ guardarEdicion(); };
    b.parentNode.insertBefore(n, b.nextSibling);
  }
  var t=null;
  document.addEventListener('input',function(ev){
    if(typeof editOn==='undefined' || !editOn) return;
    if(!ev.target || !ev.target.closest || !ev.target.closest('#main')) return;
    clearTimeout(t);
    t=setTimeout(function(){ guardarEdicion(false); },1500);
  });
  var s=document.getElementById('btn-save');
  if(s) s.addEventListener('click',function(){ guardarEdicion(false); });
})();
