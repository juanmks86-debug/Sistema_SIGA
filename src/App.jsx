import {useState,useEffect,useRef} from 'react';
import {load,save,PER,TABS,PERIODOS,REQUISITOS} from './data.js';

const usr=(d,id)=>d.usuarios.find(u=>u.id===id);
const mat=(d,id)=>d.materias.find(m=>m.id===id);
const nom=u=>u?`${u.apellido}, ${u.nombre}`:'Sin asignar';
const full=u=>`${u.nombre} ${u.apellido}`;
const notasDe=(d,i)=>d.notas.filter(n=>n.inscripcion_id===i);
const avg=a=>a.length?(a.reduce((s,n)=>s+n.nota,0)/a.length).toFixed(2):'–';
const nextId=a=>a.reduce((m,x)=>Math.max(m,x.id),0)+1;
const Chips=({d,i})=>{const n=notasDe(d,i);return n.length?n.map(x=><span key={x.id} className="chip">{x.tipo} {x.nota}</span>):<span className="mut">Sin notas</span>};

export default function App(){
 const [db,setDb]=useState(load);
 const [me,setMe]=useState(null);
 const [msg,setMsg]=useState('');
 useEffect(()=>save(db),[db]);
 const upd=fn=>setDb(d=>{const n=structuredClone(d);fn(n);return n});
 const toast=t=>{setMsg(t);setTimeout(()=>setMsg(''),2000)};
 const user=me&&usr(db,me);
 const p={db,upd,toast,user};
 return <>{user?<Shell key={user.id} {...p} salir={()=>setMe(null)}/>:<Access {...p} entrar={setMe}/>}{msg&&<div className="toast" role="status">{msg}</div>}</>;
}

const PROPUESTAS=[
 'Tecnicatura en Ciencias de Datos e IA',
 'Profesorado en Informática',
 'Profesorado en Matemática',
 'Profesorado en Ciencias de la Administración',
 'Profesorado en Inglés',
 'Tecnicatura Superior en Cocina Regional',
 'Tecnicatura en Tecnología de los Alimentos'
];

function Header({user,salir,home}){
 return <header className="top"><div className="logo" onClick={home}><span className="mark" aria-hidden="true"><svg viewBox="0 0 40 40" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 10.5C11.8 8.2 16.3 8.8 20 11.8C23.7 8.8 28.2 8.2 33 10.5V29C28.1 26.8 23.7 27.4 20 30.5C16.3 27.4 11.9 26.8 7 29V10.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/><path d="M20 12V30" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M12 16.5H16M24 16.5H28M12 21H16M24 21H28" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M29.5 5.5L31 8.5L34 10L31 11.5L29.5 14.5L28 11.5L25 10L28 8.5L29.5 5.5Z" fill="#58C4B5"/></svg></span><div><b>SIGA</b><small>Módulo de gestión académica</small></div></div>
 {user&&<div className="who"><span>{full(user).toUpperCase()}</span>
 {user.rol==='alumno'&&<span className="carrera-usuario">Carrera: {user.carrera||'Sin carrera asignada'}</span>}
 <button className="b g" onClick={salir}>Salir</button></div>}</header>;
}

function Access({db,upd,entrar}){
 const [reg,setReg]=useState(false);
 const [f,setF]=useState({email:'',pass:'',pass2:'',nombre:'',apellido:'',dni:'',carrera:PROPUESTAS[0],anioIngreso:'2026'});
 const [err,setErr]=useState('');
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const usuarioEmail=f.email.trim().toLowerCase();
 const em=reg?usuarioEmail+'@siga.edu':usuarioEmail;
 const ingresar=e=>{e.preventDefault();const u=db.usuarios.find(x=>x.email===em&&x.pass===f.pass);u?entrar(u.id):setErr('Usuario o contraseña incorrectos.')};
 const registrar=e=>{e.preventDefault();
  if(!f.nombre.trim()||!f.apellido.trim()||!usuarioEmail||!f.dni.trim())return setErr('Completá nombre, apellido, DNI y usuario.');
  if(!/^[a-z0-9._-]+$/.test(usuarioEmail))return setErr('El usuario solo puede contener letras, números, puntos, guiones y guion bajo.');
  if(f.pass.length<6)return setErr('La contraseña debe tener al menos 6 caracteres.');
  if(f.pass!==f.pass2)return setErr('Las contraseñas no coinciden.');
  if(db.usuarios.some(u=>u.email===em))return setErr('Ese usuario ya está registrado.');
  const id=nextId(db.usuarios);
  upd(d=>d.usuarios.push({id,email:em,pass:f.pass,rol:'alumno',nombre:f.nombre.trim(),apellido:f.apellido.trim(),dni:f.dni.trim(),carrera:f.carrera,anioIngreso:Number(f.anioIngreso)||new Date().getFullYear(),situacion:'regular',legajo:`A-${new Date().getFullYear()}-${String(id).padStart(3,'0')}`}));
  entrar(id)};
 const cambiar=()=>{setReg(!reg);setErr('')};
 return <><Header/><nav className="bar"><button className="on">Acceso</button></nav>
 <div className="lg"><form onSubmit={reg?registrar:ingresar}>
  <h2>{reg?'Registrate':'Ingresá tus datos'}</h2>
  {reg&&<><label>Nombre<input value={f.nombre} onChange={set('nombre')} required/></label><label>Apellido<input value={f.apellido} onChange={set('apellido')} required/></label><label>DNI<input inputMode="numeric" value={f.dni} onChange={set('dni')} required/></label><label>Carrera<select value={f.carrera} onChange={set('carrera')}>{PROPUESTAS.map(x=><option key={x}>{x}</option>)}</select></label><label>Año de ingreso<input type="number" min="2000" max="2100" value={f.anioIngreso} onChange={set('anioIngreso')}/></label></>}
  {reg?<label>Usuario<div className="email-field"><input type="text" value={f.email} onChange={set('email')} placeholder="tu.nombre" autoComplete="username" required/><span>@siga.edu</span></div></label>:<label>Usuario (email)<input type="email" value={f.email} onChange={set('email')} placeholder="usuario@siga.edu" autoComplete="username" required/></label>}
  <label>Contraseña<input type="password" value={f.pass} onChange={set('pass')} autoComplete={reg?'new-password':'current-password'}/></label>
  {reg&&<label>Repetir contraseña<input type="password" value={f.pass2} onChange={set('pass2')} autoComplete="new-password"/></label>}
  <div className="err">{err}</div>
  <p><button className="b">{reg?'Crear cuenta':'Ingresar'}</button></p>
  <p><a href="#" onClick={e=>{e.preventDefault();cambiar()}}>{reg?'Ya tengo cuenta: ingresar':'¿Sos un usuario nuevo? Registrate'}</a></p>
  {!reg&&<div className="demo">Cuentas de prueba: alumno@siga.edu / alumno123, docente@siga.edu / docente123, admin@siga.edu / admin123</div>}
 </form>
 <div><h2>SIGA</h2><p>Algunas de las cosas que podés hacer con este sistema son:</p><ul><li>Inscribirte a materias.</li><li>Consultar tu historia académica.</li><li>Ver tus notas y promedio.</li><li>Cargar notas (docentes).</li><li>Administrar materias y usuarios.</li></ul></div></div></>;
}

function Shell(p){
 const {user}=p,tabs=TABS[user.rol];
 const [tab,setTab]=useState(user.rol==='alumno'?'Inicio':tabs[0]);
 const [menuOpen,setMenuOpen]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 const [selectedTramite,setSelectedTramite]=useState('Solicitar Constancias y Certificados');
 const menuRef=useRef(null);
 useEffect(()=>{if(!menuOpen)return;const outside=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setMenuOpen(false)};const key=e=>{if(e.key==='Escape')setMenuOpen(false)};document.addEventListener('mousedown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',key)}},[menuOpen]);
 const elegir=item=>{setSelectedTramite(item);setTab('Trámites');setMenuOpen(false);setMobileOpen(false)};
 const V={Inicio:Home,'Inscripción a Materias':Inscripcion,'Trámites':Tramites,Reportes:Reportes,'Mis datos personales':Datos,'Mis materias':Docente,Materias:AdminMaterias,Usuarios:AdminUsuarios}[tab]||Pronto;
 return <><Header user={user} salir={p.salir} home={()=>user.rol==='alumno'&&setTab('Inicio')}/>
 <nav className={`bar ${mobileOpen?'mobile-open':''}`} aria-label="Navegación principal">
 <button className="nav-toggle" type="button" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)}>☰ Menú</button>
 <div className="nav-links">{tabs.map(t=>t==='Trámites'?<div className="nav-dropdown" key={t} ref={menuRef} onMouseEnter={()=>setMenuOpen(true)} onMouseLeave={()=>setMenuOpen(false)}>
 <button type="button" className={`nav-trigger ${tab===t?'on':''}`} aria-haspopup="true" aria-expanded={menuOpen} onClick={()=>{setTab(t);setMenuOpen(v=>!v)}}>Trámites <span aria-hidden="true">▾</span></button>
 {menuOpen&&<div className="nav-menu" role="menu">{TRAMITES.map(x=><button type="button" role="menuitem" key={x.nombre} className={selectedTramite===x.nombre&&tab==='Trámites'?'selected':''} onClick={()=>elegir(x.nombre)}>{x.nombre}</button>)}</div>}</div>:<button key={t} className={t===tab?'on':''} onClick={()=>{setTab(t);setMenuOpen(false);setMobileOpen(false)}}>{t}</button>)}</div>
 <span className="perfil">Perfil: {user.rol[0].toUpperCase()+user.rol.slice(1)}</span></nav>
 <main>{tab==='Trámites'?<Tramites {...p} selected={selectedTramite}/>:<V {...p} tab={tab}/>}</main></>;
}

const Pronto=({tab})=><><h1>{tab}</h1><div className="warn c">Esta sección todavía no está disponible.</div></>;

const TRAMITES=[
 {nombre:'Orientación',url:'https://alumnos.unju.edu.ar/unju/orientacion',descripcion:'Accedé a orientación y acompañamiento.'},
 {nombre:'Solicitar Constancias y Certificados',url:'https://alumnos.unju.edu.ar/unju/solicitudes',descripcion:'Gestioná solicitudes de constancias y certificados.'},
 {nombre:'Preinscripción a Propuestas',url:'https://alumnos.unju.edu.ar/unju/preinscripcion',descripcion:'Consultá las opciones de preinscripción.'},
 {nombre:'Solicitar Certificación',url:'https://alumnos.unju.edu.ar/unju/solicitar_certificacion',descripcion:'Iniciá una solicitud de certificación.'},
 {nombre:'Reasignar Optativa',url:'https://alumnos.unju.edu.ar/unju/reasignar_optativa',descripcion:'Solicitá la reasignación de una materia optativa.'},
 {nombre:'Portal de pagos',url:'https://alumnos.unju.edu.ar/unju/portal_pagos',descripcion:'Ingresá al portal de pagos.'},
 {nombre:'Convocatorias',url:'https://alumnos.unju.edu.ar/unju/convocatorias_becas',descripcion:'Consultá convocatorias y becas disponibles.'},
 {nombre:'Descargar Analítico y Diploma Digital',url:'https://alumnos.unju.edu.ar/unju/diploma_digital',descripcion:'Accedé a la descarga de documentación académica.'}
];

const CONSTANCIAS=['Alumno Regular','Materias Aprobadas','Examen'];
const DESCRIPCIONES={'Orientación':'Accedé a orientación y acompañamiento académico.','Solicitar Constancias y Certificados':'Solicitá constancias y certificados académicos.','Preinscripción a Propuestas':'Consultá las opciones de preinscripción disponibles.','Solicitar Certificación':'Iniciá una solicitud de certificación.','Reasignar Optativa':'Solicitá la reasignación de una materia optativa.','Portal de pagos':'Ingresá al portal de pagos.','Convocatorias':'Consultá convocatorias y becas disponibles.','Descargar Analítico y Diploma Digital':'Accedé a la documentación académica digital.'};
function pdfSafe(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7E]/g,' ').replace(/([\\()])/g,'\\$1')}
function descargarPDF(r,user){
 const enc=new TextEncoder(),nl='\n',crlf='\r\n';
 const clean=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7E]/g,' ').replace(/([\\()])/g,'\\$1');
 const cmds=[];
 const txt=(x,y,size,value,bold=false,color='0.12 0.19 0.28')=>{cmds.push(color+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+y+' Tm ('+clean(value)+') Tj ET')};
 const line=(x1,y1,x2,y2,color='0.78 0.83 0.89',w=1)=>{cmds.push(color+' RG '+w+' w '+x1+' '+y1+' m '+x2+' '+y2+' l S')};
 const rect=(x,y,w,h,color='0.02 0.32 0.58',lw=1)=>cmds.push(color+' RG '+lw+' w '+x+' '+y+' '+w+' '+h+' re S');
 const para=(value,x,y,maxChars=76,size=10,leading=16,bold=false)=>{const words=String(value??'').split(/\s+/);let row='';for(const word of words){const test=row?row+' '+word:word;if(test.length>maxChars&&row){txt(x,y,size,row,bold);y-=leading;row=word}else row=test}if(row)txt(x,y,size,row,bold);return y-leading};
 // Hoja A4: el certificado ocupa aprox. el 82% del ancho y el 70% de la altura.
 rect(55,125,485,590,'0.02 0.32 0.58',1.1);rect(59,129,477,582,'0.02 0.32 0.58',0.45);
 // Identidad institucional y título.
 cmds.push('0.02 0.32 0.58 RG 2 w 83 661 30 30 re S');
 line(88,667,98,684,'0.02 0.32 0.58',2);line(98,684,108,667,'0.02 0.32 0.58',2);line(88,667,108,667,'0.02 0.32 0.58',2);
 txt(121,686,15,'IES-6',true,'0.02 0.32 0.58');txt(121,672,6.5,'INSTITUTO DE EDUCACION SUPERIOR',true);
 line(245,655,245,700,'0.02 0.32 0.58',1);
 txt(265,684,15,'Certificado de Alumno Regular',true,'0.08 0.12 0.19');line(265,679,515,679,'0.02 0.32 0.58',1.1);
 // Contenido personalizado con los datos de la cuenta autenticada.
 let y=625;
 y=para('El Instituto de Educacion Superior N 6 CERTIFICA que:',78,y,74,11,17);
 y=para(full(user).toUpperCase()+' con DNI '+(user.dni||'No informado')+', Legajo Nro: '+(user.legajo||'No informado')+', es alumno/a REGULAR en la carrera de '+(user.carrera||'No informada')+'. Ano de ingreso: '+(user.anioIngreso||'No informado')+'.',78,y-4,75,11,18,true);
 y-=14;txt(90,y,10,'- No registra sanciones disciplinarias.',false);y-=42;
 y=para('A su pedido y para ser presentado ante '+(r.presentarA||'Quien corresponda')+', se expide el presente en el Instituto de Educacion Superior N 6, Ciudad Perico, Jujuy, a los '+formatoFecha(r.fechaSolicitud||r.fecha)+'.',78,y,76,10.5,17);
 y-=12;y=para('Observaciones: '+(r.observaciones||'Sin observaciones')+'.',78,y,76,10,16,true);
 y-=3;y=para('MODELO DE DEMOSTRACION - SIN VALIDEZ OFICIAL.',78,y,76,8,12,true,'0.55 0.16 0.12');
 line(78,300,517,300,'0.02 0.32 0.58',0.8);
 y=para('La condicion de alumno regular se informa a modo ilustrativo y no reemplaza una certificacion emitida por la institucion.',78,283,78,8,12);
 // QR meramente ilustrativo, sin validación real.
 const seed=String(r.id)+'-'+String(user.id)+'-SIGA',size=21,cell=3.1,ox=82,oy=165;
 cmds.push('0.08 0.13 0.20 rg');
 const finder=(x,y,fx,fy)=>x>=fx&&x<fx+7&&y>=fy&&y<fy+7&&(x===fx||x===fx+6||y===fy||y===fy+6||(x>=fx+2&&x<=fx+4&&y>=fy+2&&y<=fy+4));
 for(let yy=0;yy<size;yy++)for(let xx=0;xx<size;xx++){const v=(xx*17+yy*31+seed.charCodeAt((xx+yy)%seed.length)*7+xx*yy*3)%11;const on=finder(xx,yy,0,0)||finder(xx,yy,size-7,0)||finder(xx,yy,0,size-7)||v<5;if(on)cmds.push((ox+xx*cell).toFixed(2)+' '+(oy+(size-1-yy)*cell).toFixed(2)+' '+cell+' '+cell+' re f')}
 line(160,162,160,235,'0.02 0.32 0.58',0.8);
 txt(177,224,9,'CODIGO DE REFERENCIA',true,'0.38 0.44 0.52');txt(177,204,11,'SIGA-'+String(r.id).padStart(6,'0'),true,'0.02 0.32 0.58');
 txt(177,185,7.5,'QR ilustrativo: no valida documentos.',false);
 txt(177,171,7.5,'Datos cargados desde la cuenta iniciada.',false);
 txt(78,143,7,'SIGA · SISTEMA DE DEMOSTRACION ACADEMICA',true,'0.38 0.44 0.52');
 const content=cmds.join(nl)+nl,stream=enc.encode(content);
 const objects=[enc.encode('<< /Type /Catalog /Pages 2 0 R >>'),enc.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),enc.encode('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /ProcSet [/PDF /Text] /Font << /F1 4 0 R /F2 6 0 R >> >> /Contents 5 0 R >>'),enc.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'),joinBytes([enc.encode('<< /Length '+stream.length+' >>'+crlf+'stream'+crlf),stream,enc.encode(crlf+'endstream')]),enc.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')];
 const header=enc.encode('%PDF-1.4'+crlf+'%SIGA'+crlf),chunks=[header],offsets=[0];let position=header.length;
 objects.forEach((obj,index)=>{offsets.push(position);const head=enc.encode((index+1)+' 0 obj'+crlf),tail=enc.encode(crlf+'endobj'+crlf);chunks.push(head,obj,tail);position+=head.length+obj.length+tail.length});
 const xrefOffset=position;let xref='xref'+crlf+'0 '+(objects.length+1)+crlf+'0000000000 65535 f '+crlf;offsets.slice(1).forEach(offset=>{xref+=String(offset).padStart(10,'0')+' 00000 n '+crlf});xref+='trailer'+crlf+'<< /Size '+(objects.length+1)+' /Root 1 0 R >>'+crlf+'startxref'+crlf+xrefOffset+crlf+'%%EOF'+crlf;chunks.push(enc.encode(xref));
 const blob=new Blob(chunks,{type:'application/pdf'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='constancia-siga-'+r.id+'.pdf';link.style.display='none';document.body.appendChild(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);return true;
}
function joinBytes(parts){
 const result=new Uint8Array(parts.reduce((sum,part)=>sum+part.length,0));let offset=0;
 parts.forEach(part=>{result.set(part,offset);offset+=part.length});return result;
}
function Tramites({db,upd,toast,user,selected}){
 const [mostrarFormulario,setMostrarFormulario]=useState(false);
 const [historicas,setHistoricas]=useState(false);
 const [tipo,setTipo]=useState('Constancia de Alumno Regular');
 const [presentarA,setPresentarA]=useState('Quien corresponda');
 const [copias,setCopias]=useState('1');
 const [observaciones,setObservaciones]=useState('');
 const historial=(db.tramites||[]).filter(x=>x.alumno_id===user.id).map(r=>({
  ...r,
  constancia:r.constancia||(r.tipo==='Materias Aprobadas'?'Constancia de Actividades Aprobadas':r.tipo==='Alumno Regular'?'Constancia de Alumno Regular':r.tipo||'Constancia de Alumno Regular'),
  fechaSolicitud:r.fechaSolicitud||r.fecha,
  presentarA:r.presentarA||'Quien corresponda',
  solicitadoEn:r.solicitadoEn||'Autogestión',
  copias:Number.isFinite(Number(r.copias))?Number(r.copias):1,
  estadoVista:r.estadoVista||(r.estado==='Aprobado'?'Online':r.estado==='Rechazado'?'Rechazada':'En proceso'),
  vencimiento:r.vencimiento||fechaMasDias(r.fechaSolicitud||r.fecha,90)
 })).sort((a,b)=>(b.fechaSolicitud||'').localeCompare(a.fechaSolicitud||''));
 const limite=new Date();limite.setDate(limite.getDate()-90);
 const filas=historicas?historial:historial.filter(r=>{const d=new Date((r.fechaSolicitud||'')+'T00:00:00');return !Number.isNaN(d.getTime())&&d>=limite});
 const solicitar=e=>{e.preventDefault();const fecha=new Date().toISOString().slice(0,10);const r={id:nextId(db.tramites||[]),alumno_id:user.id,tramite:'Solicitar Constancias y Certificados',tipo:tipo.includes('Actividades')?'Materias Aprobadas':'Alumno Regular',constancia:tipo,fecha,fechaSolicitud:fecha,presentarA,solicitadoEn:'Autogestión',copias:Number(copias),estado:'Aprobado',estadoVista:'Online',vencimiento:fechaMasDias(fecha,90),observaciones:observaciones.trim()};try{descargarPDF(r,user);upd(d=>{d.tramites=d.tramites||[];d.tramites.push(r)});setObservaciones('');setMostrarFormulario(false);setHistoricas(true);toast('Constancia emitida. Si no comenzó la descarga, revisá los permisos de descargas del navegador.')}catch(error){console.error('Error al generar el PDF de SIGA:',error);toast('No se pudo generar el PDF. Revisá la consola del navegador.');}};
 if(selected!=='Solicitar Constancias y Certificados')return <><h1>Trámites</h1><div className="tramite-external"><div className="external-icon">↗</div><h3>Acceso al servicio</h3><p>Este acceso abre el servicio correspondiente en el portal externo de la Universidad.</p><a className="b external-button" href={TRAMITES.find(x=>x.nombre===selected)?.url||'#'} target="_blank" rel="noopener noreferrer">Abrir {selected} ↗</a><p className="mut external-note">Se abrirá en una pestaña nueva.</p></div></>;
 return <section className="solicitudes-view">
  {mostrarFormulario?<section className="constancia-page">
   <h1>Solicitar constancias</h1>
   <form className="constancia-form" onSubmit={solicitar}>
    <div className="constancia-row constancia-row-first">
     <label htmlFor="tipo-constancia">Constancia (*)</label>
     <select id="tipo-constancia" value={tipo} onChange={e=>setTipo(e.target.value)} required><option value="">-- Seleccione --</option><option>Constancia de Alumno Regular</option><option>Constancia de Actividades Aprobadas</option></select>
     <label htmlFor="copias-constancia">Copias (*)</label>
     <select id="copias-constancia" value={copias} onChange={e=>setCopias(e.target.value)} required>{['1','2','3'].map(x=><option key={x}>{x}</option>)}</select>
    </div>
    <div className="constancia-row">
     <label htmlFor="presentar-a">Presentar a (*)</label>
     <div className="constancia-input-icon"><input id="presentar-a" type="text" value={presentarA} onChange={e=>setPresentarA(e.target.value)} required/><span aria-hidden="true">⌕</span></div>
    </div>
    <div className="constancia-row constancia-row-textarea">
     <label htmlFor="observaciones-constancia">Observaciones</label>
     <textarea id="observaciones-constancia" rows="6" value={observaciones} onChange={e=>setObservaciones(e.target.value)}/>
    </div>
    <div className="constancia-actions"><button className="b" type="submit">Guardar</button><button className="b" type="button" onClick={()=>setMostrarFormulario(false)}>Volver</button></div>
   </form>
  </section>:<><div className="solicitudes-titlebar"><h1>Listado de solicitudes</h1><button type="button" className="b nueva-solicitud" onClick={()=>setMostrarFormulario(true)}>Nueva solicitud</button></div>
  <label className="historicas-toggle"><input type="checkbox" checked={historicas} onChange={e=>setHistoricas(e.target.checked)}/> Solicitudes históricas</label>
  <div className="solicitudes-table-wrap"><table className="solicitudes-table"><thead><tr><th>Constancia</th><th>Fecha solicitud</th><th>Presentar a</th><th>Solicitado en</th><th>Copias</th><th>Estado</th><th>Fecha vencimiento</th><th aria-label="Acciones"></th></tr></thead>
  <tbody>{filas.length?filas.map(r=><tr key={r.id}><td>{r.constancia}</td><td>{formatoFecha(r.fechaSolicitud)}</td><td>{r.presentarA}</td><td>{r.solicitadoEn}</td><td>{r.copias}</td><td><span className={'solicitud-estado '+(r.estadoVista==='Online'?'online':r.estadoVista==='Rechazada'?'rechazada':'proceso')}>{r.estadoVista}</span></td><td>{formatoFecha(r.vencimiento)}</td><td className="solicitud-action">{r.estadoVista==='Online'?<button type="button" className="icon-download" title="Descargar constancia PDF" aria-label="Descargar constancia PDF" onClick={()=>descargarPDF(r,user)}>↓</button>:<span className="mut" title="Comprobante disponible al emitirse">—</span>}</td></tr>):<tr><td colSpan="8" className="solicitudes-empty">{historicas?'No hay solicitudes registradas.':'No hay solicitudes recientes. Activá “Solicitudes históricas” para consultar el historial completo.'}</td></tr>}</tbody></table></div>
  <p className="solicitudes-footnote">Se muestran {filas.length} solicitud{filas.length===1?'':'es'} {historicas?'del historial completo':'de los últimos 90 días'}.</p>
  </>}
 </section>;
}
function fechaMasDias(fecha,dias){const d=new Date((fecha||new Date().toISOString().slice(0,10))+'T00:00:00');d.setDate(d.getDate()+dias);return d.toISOString().slice(0,10)}
function formatoFecha(fecha){return fecha?String(fecha).split('-').reverse().join('/'): '—'}
const DIAS=['lu','ma','mi','ju','vi','sá'];
const Grid=()=><table className="grid"><thead><tr><th/>{DIAS.map(d=><th key={d}>{d}</th>)}</tr></thead><tbody>{['0 - 8 hs','8 - 16 hs','16 - 24 hs'].map(h=><tr key={h}><th>{h}</th>{DIAS.map(d=><td key={d}/>)}</tr>)}</tbody></table>;

function Home({db,user}){
 const [ban,setBan]=useState(true);
 const [cuat,setCuat]=useState('Enero - Abril');
 const mis=db.inscripciones.filter(i=>i.alumno_id===user.id&&i.estado==='cursando');
 return <div className="home"><div>
  <h1>Hola {full(user).toUpperCase()}</h1>
  <h3 className="mut">Para ver la oferta del Campus Virtual Universitario Nacional, <a href="#" onClick={e=>e.preventDefault()}>hacé click acá</a></h3>
  {ban&&<div className="warn"><button className="x" aria-label="Cerrar" onClick={()=>setBan(false)}>×</button>
   <h3 className="c">Adeudás los siguientes requisitos de ingreso.</h3><p className="c">Comunicate con el departamento de alumnos para resolver tu situación</p>
   <table><thead><tr><th>Requisito</th><th>Fecha límite presentación</th><th>Estado presentación digital</th></tr></thead><tbody>{REQUISITOS.map(r=><tr key={r.n}><td>{r.n}</td><td>{r.f}</td><td>-- {r.e} --</td></tr>)}</tbody></table></div>}
  <div className="two"><section><h3 className="mut">Períodos lectivos</h3>{PERIODOS.map(x=><p key={x.n}><b>{x.n}</b><br/>Inicio: {x.ini} · Fin: {x.fin}</p>)}</section>
  <section><h3 className="mut">Encuestas pendientes</h3><div className="warn c">No hay encuestas pendientes para completar</div></section></div></div>
  <aside className="side"><h3 className="mut">Inscripciones</h3>
   <select value={cuat} onChange={e=>setCuat(e.target.value)} aria-label="Cuatrimestre">{['Enero - Abril','Mayo - Agosto','Septiembre - Diciembre'].map(c=><option key={c}>{c}</option>)}</select>
   {mis.length>0&&<div className="pink">Hay materias que no aparecen en la grilla porque no tienen horario asignado</div>}
   <h4 className="mut">{cuat}</h4><Grid/></aside></div>;
}

function Inscripcion({db,upd,toast,user}){
 const mis=db.inscripciones.filter(i=>i.alumno_id===user.id);
 const activas=mis.filter(i=>i.estado!=='baja');
 const libres=db.materias.filter(m=>!mis.some(i=>i.materia_id===m.id&&i.estado!=='baja'&&i.estado!=='libre'));
 const insc=id=>{upd(d=>{const i=d.inscripciones.find(x=>x.alumno_id===user.id&&x.materia_id===id&&x.periodo===PER);i?i.estado='cursando':d.inscripciones.push({id:nextId(d.inscripciones),alumno_id:user.id,materia_id:id,periodo:PER,estado:'cursando'})});toast('Inscripción registrada')};
 const baja=id=>{upd(d=>{d.inscripciones.find(i=>i.id===id).estado='baja'});toast('Baja registrada')};
 return <><h1>Inscripción a Materias</h1><p className="mut">Período {PER}</p>
 <h3 className="mut">Mis inscripciones</h3><div className="box">{activas.length?<table><thead><tr><th>Materia</th><th>Período</th><th>Estado</th><th/></tr></thead><tbody>{activas.map(i=><tr key={i.id}><td>{mat(db,i.materia_id).nombre}</td><td>{i.periodo}</td><td className={'st '+i.estado}>{i.estado}</td><td>{i.estado==='cursando'&&<button className="b d" onClick={()=>baja(i.id)}>Darme de baja</button>}</td></tr>)}</tbody></table>:<p className="mut">Todavía no estás inscripto a ninguna materia.</p>}</div>
 <h3 className="mut">Materias disponibles</h3><div className="box">{libres.length?<table><thead><tr><th>Materia</th><th>Año</th><th>Docente</th><th/></tr></thead><tbody>{libres.map(m=><tr key={m.id}><td>{m.nombre}</td><td>{m.anio}º</td><td>{nom(usr(db,m.docente_id))}</td><td><button className="b" onClick={()=>insc(m.id)}>Inscribirme</button></td></tr>)}</tbody></table>:<p className="mut">No hay materias disponibles.</p>}</div></>;
}

function Reportes({db,user}){
 const hist=db.inscripciones.filter(i=>i.alumno_id===user.id&&notasDe(db,i.id).length);
 const all=hist.flatMap(i=>notasDe(db,i.id));
 return <><h1>Historia académica</h1><p className="mut">{full(user)} · legajo {user.legajo}</p>
 <div className="box"><span className="big">{avg(all)}</span> promedio general sobre {all.length} notas</div>
 <div className="box">{hist.length?<table><thead><tr><th>Materia</th><th>Período</th><th>Estado</th><th>Notas</th><th>Promedio</th></tr></thead><tbody>{hist.map(i=><tr key={i.id}><td>{mat(db,i.materia_id).nombre}</td><td>{i.periodo}</td><td className={'st '+i.estado}>{i.estado}</td><td><Chips d={db} i={i.id}/></td><td>{avg(notasDe(db,i.id))}</td></tr>)}</tbody></table>:<p className="mut">Aún no tenés notas cargadas.</p>}</div></>;
}

function Datos({upd,toast,user}){
 const [n,setN]=useState(user.nombre),[a,setA]=useState(user.apellido),[dni,setDni]=useState(user.dni||''),[carrera,setCarrera]=useState(user.carrera||PROPUESTAS[0]),[ingreso,setIngreso]=useState(user.anioIngreso||''),[situacion,setSituacion]=useState(user.situacion||'regular');
 const guardar=()=>{if(!n.trim()||!a.trim()||!dni.trim())return toast('Completá nombre, apellido y DNI');upd(d=>{const u=usr(d,user.id);u.nombre=n.trim();u.apellido=a.trim();u.dni=dni.trim();u.carrera=carrera;u.anioIngreso=Number(ingreso)||null;u.situacion=situacion});toast('Datos académicos actualizados en este dispositivo')};
 return <><h1>Mis datos personales</h1><div className="box form"><label>Nombre<input value={n} onChange={e=>setN(e.target.value)}/></label><label>Apellido<input value={a} onChange={e=>setA(e.target.value)}/></label><label>DNI<input value={dni} onChange={e=>setDni(e.target.value)}/></label><label>Legajo<input value={user.legajo||''} readOnly/></label><label>Carrera<select value={carrera} onChange={e=>setCarrera(e.target.value)}>{PROPUESTAS.map(x=><option key={x}>{x}</option>)}</select></label><label>Año de ingreso<input type="number" min="2000" max="2100" value={ingreso} onChange={e=>setIngreso(e.target.value)}/></label><label>Situación académica<select value={situacion} onChange={e=>setSituacion(e.target.value)}><option value="regular">Regular</option><option value="condicional">Condicional</option><option value="libre">Libre</option></select></label><p>Email: {user.email}</p><button className="b" onClick={guardar}>Guardar cambios</button></div></>;
}

function NotaForm({id,onCargar}){
 const [t,setT]=useState('parcial'),[v,setV]=useState('');
 return <div className="row"><select value={t} onChange={e=>setT(e.target.value)} aria-label="Tipo">{['parcial','recuperatorio','final'].map(x=><option key={x}>{x}</option>)}</select><input type="number" min="0" max="10" step="0.5" value={v} onChange={e=>setV(e.target.value)} style={{width:70}} aria-label="Nota"/><button className="b" onClick={()=>{onCargar(id,t,parseFloat(v));setV('')}}>Cargar nota</button></div>;
}

function Docente({db,upd,toast,user}){
 const ms=db.materias.filter(m=>m.docente_id===user.id);
 const [sel,setSel]=useState(null);
 const ins=sel?db.inscripciones.filter(i=>i.materia_id===sel&&i.estado!=='baja'):[];
 const cargar=(iid,tipo,nota)=>{if(isNaN(nota)||nota<0||nota>10)return toast('La nota debe estar entre 0 y 10');upd(d=>d.notas.push({id:nextId(d.notas),inscripcion_id:iid,tipo,nota}));toast('Nota cargada')};
 const estado=(id,v)=>{upd(d=>{d.inscripciones.find(i=>i.id===id).estado=v});toast('Estado actualizado')};
 return <><h1>Mis materias</h1><p className="mut">Elegí una materia para ver sus inscriptos y cargar notas.</p>
 <div className="row">{ms.map(m=><button key={m.id} className={'b '+(sel===m.id?'':'g')} onClick={()=>setSel(m.id)}>{m.nombre}</button>)}{!ms.length&&<span className="mut">No tenés materias asignadas.</span>}</div>
 {sel&&<div className="box">{ins.length?<table><thead><tr><th>Alumno</th><th>Estado</th><th>Notas</th><th>Cargar nota</th></tr></thead><tbody>{ins.map(i=>{const a=usr(db,i.alumno_id);return <tr key={i.id}><td>{nom(a)}<br/><span className="mut">{a.legajo}</span></td><td><select value={i.estado} onChange={e=>estado(i.id,e.target.value)} aria-label="Estado">{['cursando','regular','aprobada','libre'].map(s=><option key={s}>{s}</option>)}</select></td><td><Chips d={db} i={i.id}/></td><td><NotaForm id={i.id} onCargar={cargar}/></td></tr>})}</tbody></table>:<p className="mut">Esta materia no tiene inscriptos todavía.</p>}</div>}</>;
}

function AdminMaterias({db,upd,toast}){
 const [f,setF]=useState({codigo:'',nombre:'',anio:1,docente:db.usuarios.find(u=>u.rol==='docente')?.id||''});
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const crear=()=>{if(!f.codigo.trim()||!f.nombre.trim())return toast('Completá código y nombre');upd(d=>d.materias.push({id:nextId(d.materias),codigo:f.codigo.trim(),nombre:f.nombre.trim(),anio:+f.anio||1,docente_id:+f.docente||null}));setF({...f,codigo:'',nombre:''});toast('Materia creada')};
 const borrar=id=>{if(db.inscripciones.some(i=>i.materia_id===id))return toast('Tiene inscripciones: no se puede eliminar');upd(d=>{d.materias=d.materias.filter(m=>m.id!==id)});toast('Materia eliminada')};
 return <><h1>Materias</h1><div className="box row"><input placeholder="Código" value={f.codigo} onChange={set('codigo')} style={{width:90}}/><input placeholder="Nombre de la materia" value={f.nombre} onChange={set('nombre')} style={{flex:1,minWidth:160}}/><input type="number" min="1" max="6" value={f.anio} onChange={set('anio')} style={{width:70}} aria-label="Año"/><select value={f.docente} onChange={set('docente')} aria-label="Docente">{db.usuarios.filter(u=>u.rol==='docente').map(u=><option key={u.id} value={u.id}>{nom(u)}</option>)}</select><button className="b" onClick={crear}>Crear materia</button></div>
 <div className="box"><table><thead><tr><th>Código</th><th>Materia</th><th>Año</th><th>Docente</th><th/></tr></thead><tbody>{db.materias.map(m=><tr key={m.id}><td>{m.codigo}</td><td>{m.nombre}</td><td>{m.anio}º</td><td>{nom(usr(db,m.docente_id))}</td><td><button className="b d" onClick={()=>borrar(m.id)}>Eliminar</button></td></tr>)}</tbody></table></div></>;
}

function AdminUsuarios({db}){
 return <><h1>Usuarios</h1><p className="mut">Los alumnos se registran solos desde la pantalla de acceso.</p><div className="box"><table><thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Legajo</th></tr></thead><tbody>{db.usuarios.map(u=><tr key={u.id}><td>{nom(u)}</td><td>{u.email}</td><td>{u.rol}</td><td>{u.legajo||'–'}</td></tr>)}</tbody></table></div></>;
}
