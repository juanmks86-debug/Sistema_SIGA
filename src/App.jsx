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
 const [propuesta,setPropuesta]=useState(PROPUESTAS[0]);
 return <header className="top"><div className="logo" onClick={home}><span className="mark">S</span><div><b>SIGA</b><small>Módulo de gestión académica</small></div></div>
 {user&&<div className="who"><span>{full(user).toUpperCase()}</span>
 {user.rol==='alumno'&&<label>Carrera: <select value={propuesta} onChange={e=>setPropuesta(e.target.value)}>{PROPUESTAS.map(x=><option key={x} value={x}>{x}</option>)}</select></label>}
 <button className="b g" onClick={salir}>Salir</button></div>}</header>;
}

function Access({db,upd,entrar}){
 const [reg,setReg]=useState(false);
 const [f,setF]=useState({email:'',pass:'',pass2:'',nombre:'',apellido:''});
 const [err,setErr]=useState('');
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const em=f.email.trim().toLowerCase();
 const ingresar=e=>{e.preventDefault();const u=db.usuarios.find(x=>x.email===em&&x.pass===f.pass);u?entrar(u.id):setErr('Usuario o contraseña incorrectos.')};
 const registrar=e=>{e.preventDefault();
  if(!f.nombre.trim()||!f.apellido.trim()||!em)return setErr('Completá nombre, apellido y email.');
  if(f.pass.length<6)return setErr('La contraseña debe tener al menos 6 caracteres.');
  if(f.pass!==f.pass2)return setErr('Las contraseñas no coinciden.');
  if(db.usuarios.some(u=>u.email===em))return setErr('Ese email ya está registrado.');
  const id=nextId(db.usuarios);
  upd(d=>d.usuarios.push({id,email:em,pass:f.pass,rol:'alumno',nombre:f.nombre.trim(),apellido:f.apellido.trim(),legajo:`A-${new Date().getFullYear()}-${String(id).padStart(3,'0')}`}));
  entrar(id)};
 const cambiar=()=>{setReg(!reg);setErr('')};
 return <><Header/><nav className="bar"><button className="on">Acceso</button></nav>
 <div className="lg"><form onSubmit={reg?registrar:ingresar}>
  <h2>{reg?'Registrate':'Ingresá tus datos'}</h2>
  {reg&&<><label>Nombre<input value={f.nombre} onChange={set('nombre')}/></label><label>Apellido<input value={f.apellido} onChange={set('apellido')}/></label></>}
  <label>{reg?'Email':'Usuario (email)'}<input type="email" value={f.email} onChange={set('email')} autoComplete="username"/></label>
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
function descargarPDF(r,user){const lines=['SISTEMA SIGA - COMPROBANTE DE TRAMITE','Instituto de Educacion Superior N 6','',`Alumno: ${full(user)}`,`Legajo: ${user.legajo||'No informado'}`,`Tramite: ${r.tramite}`,`Tipo: ${r.tipo}`,`Fecha: ${r.fecha}`,`Estado: ${r.estado}`,'','Documento de demostracion - sin validez administrativa.'];const stream='BT /F1 12 Tf 50 790 Td '+lines.map((s,i)=>`${i?'0 -22 Td ':''}(${pdfSafe(s)}) Tj`).join(' ')+' ET';const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];let pdf='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`});const x=pdf.length;pdf+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`;offsets.slice(1).forEach(n=>pdf+=String(n).padStart(10,'0')+' 00000 n \n');pdf+=`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=`comprobante-siga-${r.id}.pdf`;a.click();URL.revokeObjectURL(url)}
function Tramites({db,upd,toast,user,selected}){const [tipo,setTipo]=useState(CONSTANCIAS[0]),[observaciones,setObservaciones]=useState('');const historial=(db.tramites||[]).filter(x=>x.alumno_id===user.id).sort((a,b)=>b.fecha.localeCompare(a.fecha));const solicitar=e=>{e.preventDefault();const r={id:nextId(db.tramites||[]),alumno_id:user.id,tramite:'Solicitar Constancias y Certificados',tipo,observaciones:observaciones.trim(),fecha:new Date().toISOString().slice(0,10),estado:'Pendiente'};upd(d=>{d.tramites=d.tramites||[];d.tramites.push(r)});setObservaciones('');toast('Solicitud registrada correctamente')};return <><h1>Trámites</h1><p className="mut">Gestiones y solicitudes académicas del alumno.</p><div className="tramite-layout"><aside className="tramite-sidebar"><h3>Gestiones disponibles</h3>{TRAMITES.map(x=><div key={x.nombre} className={selected===x.nombre?'active':''}>{x.nombre}</div>)}</aside><section className="tramite-panel"><div className="tramite-heading"><span className="tramite-kicker">GESTIÓN ACADÉMICA</span><h2>{selected}</h2><p>{DESCRIPCIONES[selected]}</p></div>{selected==='Solicitar Constancias y Certificados'?<><form className="solicitud-form" onSubmit={solicitar}><h3>Nueva solicitud</h3><label>Tipo de constancia<select value={tipo} onChange={e=>setTipo(e.target.value)}>{CONSTANCIAS.map(x=><option key={x}>{x}</option>)}</select></label><label>Observaciones <span className="mut">(opcional)</span><textarea rows="3" value={observaciones} onChange={e=>setObservaciones(e.target.value)} placeholder="Escribí alguna aclaración para el departamento de alumnos..."/></label><button className="b" type="submit">Solicitar</button></form><div className="historial-head"><div><h3>Historial de trámites</h3><p className="mut">Consultá el estado de tus solicitudes.</p></div><span className="history-count">{historial.length} registros</span></div><div className="box historial-table">{historial.length?<table><thead><tr><th>Fecha</th><th>Tipo de trámite</th><th>Estado</th><th>Documento</th></tr></thead><tbody>{historial.map(r=><tr key={r.id}><td>{r.fecha.split('-').reverse().join('/')}</td><td><b>{r.tramite}</b><small className="table-sub">{r.tipo}</small></td><td><span className={`estado estado-${r.estado.toLowerCase()}`}>{r.estado}</span></td><td>{r.estado==='Aprobado'?<button type="button" className="b download-btn" onClick={()=>descargarPDF(r,user)}>↓ Descargar PDF</button>:<span className="mut">No disponible</span>}</td></tr>)}</tbody></table>:<p className="mut empty-history">Todavía no realizaste solicitudes.</p>}</div></>:<div className="tramite-external"><div className="external-icon">↗</div><h3>Acceso al servicio</h3><p>Este acceso abre el servicio correspondiente en el portal externo de la Universidad.</p><a className="b external-button" href={TRAMITES.find(x=>x.nombre===selected)?.url||'#'} target="_blank" rel="noopener noreferrer">Abrir {selected} ↗</a><p className="mut external-note">Se abrirá en una pestaña nueva.</p></div>}</section></div></>}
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
 const [n,setN]=useState(user.nombre),[a,setA]=useState(user.apellido);
 const guardar=()=>{if(!n.trim()||!a.trim())return toast('Completá nombre y apellido');upd(d=>{const u=usr(d,user.id);u.nombre=n.trim();u.apellido=a.trim()});toast('Datos actualizados')};
 return <><h1>Mis datos personales</h1><div className="box form"><label>Nombre<input value={n} onChange={e=>setN(e.target.value)}/></label><label>Apellido<input value={a} onChange={e=>setA(e.target.value)}/></label><p>Email: {user.email}{user.legajo&&<> · Legajo: {user.legajo}</>}</p><button className="b" onClick={guardar}>Guardar cambios</button></div></>;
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
