import { readFile } from 'node:fs/promises';
import { z } from 'zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const web = z.string().url().refine(value => /^https?:\/\//.test(value));
const memberSource = z.union([web, z.literal('/documentos/resolucion-115-2026-vin-unt.pdf')]);
const date = z.string().date();
const detail = z.object({title:text,description:text,source:web}).strict();
const schemas = {
  'former-members':z.object({slug,name:text,period:text.optional(),periodEn:text.optional(),source:memberSource}).strict(),
  calls:z.object({slug,title:text,titleEn:text.optional(),summary:text,summaryEn:text.optional(),category:z.enum(['Estudiantes','Proyectos','Seminarios','Becas','Oportunidades académicas']),start:date,end:date,link:web,source:web}).strict().refine(call=>call.end>=call.start,'Intervalo de fechas inválido'),
  collaborations:z.object({slug,title:text,edition:text,description:text,descriptionEn:text,institutions:z.array(text).min(1),source:web,website:web,event:slug.optional()}).strict(),
  members:z.object({slug,name:text,degree:text.optional(),biography:text.optional(),biographyEn:text.optional(),degreeEn:text.optional(),roleEn:text.optional(),areasEn:text.optional(),academicUrls:z.array(web).optional(),institution:text.optional(),category:z.enum(['Investigadores','Investigadores externos','Estudiantes de posgrado','Estudiantes de pregrado','Integrantes']),source:memberSource,role:text.optional(),areas:text.optional(),email:z.string().email().optional(),orcid:web.optional(),scholar:web.optional(),arxiv:web.optional(),cti:web.optional()}).strict(),
  events:z.object({slug,title:text,category:z.enum(['Congresos','Conferencias','Seminarios','Coloquios','Cursos','Talleres']),summary:text,place:text.optional(),source:web,link:web.nullish(),start:date.nullish(),end:date.nullish(),endMonth:z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),resources:z.array(z.object({label:text,href:web})).optional(),blocks:z.array(z.object({title:text,items:z.array(text).min(1)})).optional()}).strict().refine(event=>(!event.end || (event.start && event.end>=event.start)) && (!event.endMonth || (!event.end && event.start && event.endMonth>=event.start.slice(0,7))), 'Intervalo de fechas inválido'),
  research:z.object({slug,title:text,intro:text,paragraphs:z.array(text).min(1),projects:z.array(detail).optional(),workingGroups:z.array(detail).optional(),topics:z.array(detail).optional(),collaborations:z.array(detail).optional()}).strict(),
  publications:z.object({slug,title:text,authors:z.array(text).min(1),year:z.number().int().min(1600).max(2200),journal:text.optional(),type:text,area:z.enum(['Cosmología','Gravitación','Matemáticas']),doi:z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),arxiv:web.optional(),link:web.optional(),abstract:text.optional(),source:web,affiliation:text.regex(/\bGRACOCC\b/i),affiliatedAuthors:z.array(text).min(1),featured:z.boolean().optional(),members:z.array(slug).optional()}).strict(),
};
const collections = {};
for(const [name,schema] of Object.entries(schemas)){
  const input=JSON.parse(await readFile(new URL('../src/content/'+name+'.json',import.meta.url),'utf8'));
  const result=z.array(schema).safeParse(input);
  if(!result.success) throw Error(name+'\n'+result.error.message);
  const ids = new Set();
  for(const item of result.data){
    if(ids.has(item.slug)) throw Error(name+': identificador duplicado '+item.slug);
    ids.add(item.slug);
  }
  collections[name]=result.data;
  console.log(name+': '+result.data.length+' registros válidos');
}
const ids=new Set(collections.members.map(item=>item.slug));
const bibliography = z.record(z.array(z.object({title:text,year:z.number().int().positive().optional(),url:web,journal:text.optional(),kind:z.enum(['article','preprint','talk']).optional()}).strict()));
const worksByMember = bibliography.parse(JSON.parse(await readFile(new URL('../src/content/member-works.json',import.meta.url),'utf8')));
for(const member of Object.keys(worksByMember)) if(!ids.has(member)) throw Error('Autor de bibliografía desconocido: '+member);
const publicationDois=new Set();
for(const item of collections.publications){
  const doi=item.doi?.toLowerCase();
  if(doi && publicationDois.has(doi)) throw new Error('DOI duplicado: '+doi);
  if(doi) publicationDois.add(doi);
  if(item.affiliatedAuthors.some(name=>!item.authors.includes(name))) throw new Error('La afiliación debe corresponder a un autor del artículo: '+item.slug);
  for(const id of item.members || []) if(!ids.has(id)) throw Error(item.slug+': miembro desconocido '+id);
}const eventIds=new Set(collections.events.map(event=>event.slug));
for(const item of collections.collaborations){
  if(item.event && !eventIds.has(item.event)) throw Error(item.slug+': evento desconocido '+item.event);
}
