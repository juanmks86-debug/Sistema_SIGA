export const PER='2026-2C';
export const TABS={
 alumno:['Inscripción a Materias','Inscripción a Exámenes','Reportes','Encuestas','Trámites','Mis datos personales','Cursos'],
 docente:['Mis materias','Mis datos personales'],
 admin:['Materias','Usuarios']};
export const PERIODOS=[{n:'1º cuatrimestre',ini:'09/03/2026',fin:'03/07/2026'},{n:'2º cuatrimestre',ini:'03/08/2026',fin:'27/11/2026'}];
export const REQUISITOS=[{n:'Carnet sanitario',f:'16/12/2025',e:'No presentado'}];
const SEED={
 usuarios:[
  {id:1,email:'admin@siga.edu',pass:'admin123',rol:'admin',nombre:'Marta',apellido:'Quispe',legajo:''},
  {id:2,email:'docente@siga.edu',pass:'docente123',rol:'docente',nombre:'Luis',apellido:'Cardozo',legajo:'D-101'},
  {id:3,email:'docente2@siga.edu',pass:'docente123',rol:'docente',nombre:'Ana',apellido:'Mamaní',legajo:'D-102'},
  {id:4,email:'alumno@siga.edu',pass:'alumno123',rol:'alumno',nombre:'Sofía',apellido:'Rojas',dni:'40123456',legajo:'A-2024-017',carrera:'Tecnicatura en Ciencias de Datos e IA',anioIngreso:2024,situacion:'regular'},
  {id:5,email:'alumno2@siga.edu',pass:'alumno123',rol:'alumno',nombre:'Tomás',apellido:'Vilte',dni:'40987654',legajo:'A-2024-032',carrera:'Tecnicatura en Ciencias de Datos e IA',anioIngreso:2024,situacion:'regular'},
  {id:6,email:'juan@siga.edu',pass:'alumno123',rol:'alumno',nombre:'Juan Israel',apellido:'Flores',dni:'39202857',legajo:'APU004623',carrera:'Tecnicatura en Ciencias de Datos e IA',anioIngreso:2021,situacion:'regular'}],
 materias:[
  {id:1,codigo:'BD1',nombre:'Base de Datos I',anio:2,docente_id:2},
  {id:2,codigo:'RED1',nombre:'Redes I',anio:2,docente_id:3},
  {id:3,codigo:'POO',nombre:'Programación Orientada a Objetos',anio:2,docente_id:2},
  {id:4,codigo:'SO1',nombre:'Sistemas Operativos',anio:1,docente_id:3},
  {id:5,codigo:'ING',nombre:'Inglés Técnico',anio:1,docente_id:3}],
 tramites:[
  {id:1,alumno_id:4,tramite:'Solicitar Constancias y Certificados',tipo:'Alumno Regular',constancia:'Constancia de Alumno Regular',fecha:'2026-11-20',fechaSolicitud:'2026-11-20',presentarA:'BEGUP',solicitadoEn:'Autogestión',copias:1,estado:'Aprobado',estadoVista:'Online',vencimiento:'2027-02-18',observaciones:'Para presentar en becas.'},
  {id:2,alumno_id:4,tramite:'Solicitar Constancias y Certificados',tipo:'Materias Aprobadas',constancia:'Constancia de Actividades Aprobadas',fecha:'2026-11-25',fechaSolicitud:'2026-11-25',presentarA:'Quien corresponda',solicitadoEn:'Autogestión',copias:1,estado:'Aprobado',estadoVista:'Online',vencimiento:'2027-02-23',observaciones:''},
  {id:3,alumno_id:4,tramite:'Solicitar Constancias y Certificados',tipo:'Alumno Regular',constancia:'Constancia de Alumno Regular',fecha:'2026-11-26',fechaSolicitud:'2026-11-26',presentarA:'Quien corresponda',solicitadoEn:'Autogestión',copias:2,estado:'Pendiente',estadoVista:'En proceso',vencimiento:'2027-02-24',observaciones:''},
  {id:4,alumno_id:4,tramite:'Solicitar Constancias y Certificados',tipo:'Materias Aprobadas',constancia:'Constancia de Actividades Aprobadas',fecha:'2026-11-27',fechaSolicitud:'2026-11-27',presentarA:'BEGUP',solicitadoEn:'Autogestión',copias:1,estado:'Aprobado',estadoVista:'Online',vencimiento:'2027-02-25',observaciones:'Presentación para beca.'},
  {id:5,alumno_id:5,tramite:'Solicitar Constancias y Certificados',tipo:'Alumno Regular',constancia:'Constancia de Alumno Regular',fecha:'2026-11-18',fechaSolicitud:'2026-11-18',presentarA:'Quien corresponda',solicitadoEn:'Autogestión',copias:1,estado:'Aprobado',estadoVista:'Online',vencimiento:'2027-02-16',observaciones:''},
  {id:6,alumno_id:5,tramite:'Solicitar Constancias y Certificados',tipo:'Materias Aprobadas',constancia:'Constancia de Actividades Aprobadas',fecha:'2026-11-19',fechaSolicitud:'2026-11-19',presentarA:'Quien corresponda',solicitadoEn:'Autogestión',copias:1,estado:'Pendiente',estadoVista:'En proceso',vencimiento:'2027-02-17',observaciones:''},
  {id:7,alumno_id:6,tramite:'Solicitar Constancias y Certificados',tipo:'Alumno Regular',constancia:'Constancia de Alumno Regular',fecha:'2026-11-27',fechaSolicitud:'2026-11-27',presentarA:'BEGUP',solicitadoEn:'Autogestión',copias:1,estado:'Aprobado',estadoVista:'Online',vencimiento:'2027-03-31',observaciones:'Sin observaciones.'}],
 inscripciones:[
  {id:1,alumno_id:4,materia_id:1,periodo:'2026-1C',estado:'aprobada'},
  {id:2,alumno_id:4,materia_id:2,periodo:PER,estado:'cursando'},
  {id:3,alumno_id:5,materia_id:1,periodo:PER,estado:'cursando'},
  {id:4,alumno_id:4,materia_id:3,periodo:PER,estado:'regular'}],
 notas:[
  {id:1,inscripcion_id:1,tipo:'parcial',nota:8},{id:2,inscripcion_id:1,tipo:'final',nota:9},
  {id:3,inscripcion_id:2,tipo:'parcial',nota:7},{id:4,inscripcion_id:4,tipo:'parcial',nota:6},
  {id:5,inscripcion_id:3,tipo:'parcial',nota:5}]};
export function load(){try{const s=localStorage.getItem('siga-db');if(s){const d=JSON.parse(s);if(!Array.isArray(d.tramites))d.tramites=structuredClone(SEED.tramites);d.usuarios=[...d.usuarios.map(u=>({...SEED.usuarios.find(s=>s.id===u.id),...u})),...SEED.usuarios.filter(s=>!d.usuarios.some(u=>u.id===s.id))];return d}}catch{}return structuredClone(SEED)}
export function save(d){try{localStorage.setItem('siga-db',JSON.stringify(d))}catch{}}
