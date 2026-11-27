import {useState,useEffect} from 'react';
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
 const V={Inicio:Home,'Inscripción a Materias':Inscripcion,'Trámites':Tramites,Reportes:Reportes,'Mis datos personales':Datos,'Mis materias':Docente,Materias:AdminMaterias,Usuarios:AdminUsuarios}[tab]||Pronto;
 return <><Header user={user} salir={p.salir} home={()=>user.rol==='alumno'&&setTab('Inicio')}/>
 <nav className="bar">{tabs.map(t=><button key={t} className={t===tab?'on':''} onClick={()=>setTab(t)}>{t}</button>)}<span className="perfil">Perfil: {user.rol[0].toUpperCase()+user.rol.slice(1)}</span></nav>
 <main><V {...p} tab={tab}/></main></>;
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

function Tramites(){
 return <><h1>Trámites</h1><p className="mut">Accesos a servicios y gestiones académicas.</p>
  <div className="box"><div className="tramites-grid">{TRAMITES.map((item,i)=><a className="tramite-link" key={item.url} href={item.url} target="_blank" rel="noopener noreferrer">
   <span className="tramite-num">{String(i+1).padStart(2,'0')}</span>
   <span className="tramite-info"><b>{item.nombre}</b><small>{item.descripcion}</small></span>
   <span className="tramite-arrow" aria-hidden="true">↗</span>
  </a>)}</div></div>
 </>;
}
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
