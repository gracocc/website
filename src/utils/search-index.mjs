import { labels, localizedPath } from '../i18n/config.mjs';
import { name, faculty, university, address, email, url } from './site.mjs';
import { membersEn, eventsEn, researchEn, areasEn, nameEn, summariesEn } from '../i18n/english.mjs';
import members from '../content/members.json';
import events from '../content/events.json';
import research from '../content/research.json';
import publications from '../content/publications.json';
import calls from '../content/calls.json';
import collaborations from '../content/collaborations.json';
import formerMembers from '../content/former-members.json';
import {reviewEnabled} from './review.mjs';
const descriptions={
  nosotros:['Misión, visión, trayectoria y Laboratorio de Física Teórica.','Mission, vision, history and the Theoretical Physics Laboratory.'],
  miembros:['Investigadores y estudiantes de GRACOCC.','GRACOCC researchers and students.'],
  'antiguos-integrantes':['Directorio de antiguos integrantes de GRACOCC.','Directory of former GRACOCC members.'],
  investigacion:['Líneas de investigación en gravitación y cosmología.','Research in gravitation and cosmology.'],
  publicaciones:['Producción científica y exportación de citas.','Research publications and citation exports.'],
  eventos:['Congresos, conferencias, cursos y coloquios.','Meetings, conferences, courses and colloquia.'],
  conexiones:['Mapa interactivo de las sedes y los vínculos académicos de GRACOCC.','Interactive map of GRACOCC academic locations and connections.'],
  contacto:[faculty+' · '+address+' · '+email,'Faculty of Physical and Mathematical Sciences · '+address+' · '+email],
  colaboraciones:['Cooperación académica documentada.','Documented academic cooperation.'],
  convocatorias:['Oportunidades académicas.','Academic opportunities.'],
};
export function searchIndex(lang){
 const en=lang==='en';
 const make=(route,title,description,extra='',anchor='')=>({href:url(localizedPath(route,lang)+anchor),title,description,extra});
 return [
   make('','GRACOCC',en?nameEn:name,university),
   ...Object.entries(descriptions).map(([key,summary])=>make(key,labels(key,lang),summary[en?1:0])),
   ...(reviewEnabled?[make('revision-recursos',labels('revision-recursos',lang),en?'Local review archive of original photographs, posters and institutional materials.':'Archivo de revisión local con fotografías, afiches y materiales institucionales.')]:[]),
   ...(en?membersEn:members).map(m=>make('miembros/'+m.slug,m.name,[m.degree,m.institution,m.category].filter(Boolean).join(' · '),[m.areas,m.orcid,m.role,m.email,...publications.filter(p=>p.members?.includes(m.slug)).map(p=>p.title)].filter(Boolean).join(' '))),
   ...(en?eventsEn:events).map(e=>make('eventos/'+e.slug,e.title,e.summary,[e.category,e.place,...(e.blocks||[]).flatMap(b=>b.items)].join(' '))),
   ...(en?researchEn:research).map(r=>make('investigacion',r.title,r.intro,r.paragraphs.join(' '),'#'+r.slug)),
   ...publications.map(p=>make('publicaciones',p.title,[p.journal,p.year,en?areasEn[p.area]:p.area].join(' · '),[p.doi,...p.affiliatedAuthors,en?summariesEn[p.slug]:p.abstract].filter(Boolean).join(' '),'#'+p.slug)),
   ...formerMembers.map(m=>make('antiguos-integrantes',m.name,en?m.periodEn:m.period)),
   ...collaborations.map(c=>make('colaboraciones',c.title,c.institutions.join(' · '))),
   ...calls.map(c=>make('convocatorias',en?c.titleEn||c.title:c.title,en?c.summaryEn||'Academic opportunity':c.summary)),
 ];
}
