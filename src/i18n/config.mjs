export const defaultLocale='es';
export const supportedLocales=['es','en'];
const sections={
  '':['Inicio','Home',''],
  'nosotros':['Nosotros','About','about'],
  'miembros':['Miembros','Members','members'],
  'antiguos-integrantes':['Antiguos integrantes','Former members','former-members'],
  'investigacion':['Investigación','Research','research'],
  'publicaciones':['Publicaciones','Publications','publications'],
  'eventos':['Eventos','Events','events'],
  'conexiones':['Conexiones','Connections','connections'],
  'contacto':['Contacto','Contact','contact'],
  'colaboraciones':['Colaboraciones','Collaborations','collaborations'],
  'convocatorias':['Convocatorias','Opportunities','opportunities'],
  'buscar':['Buscar','Search','search'],
  'revision-recursos':['Recursos originales','Original resources','original-resources'],
  '404':['Página no encontrada','Page not found','404'],
};
export const labels=(section,lang)=>sections[section]?.[lang==='en'?1:0]||section;
export const navigation=['','nosotros','miembros','investigacion','publicaciones','eventos','conexiones','contacto'];
export function localizedPath(path,lang){
  const [section='',...rest]=path.replace(/^\/|\/$/g,'').split('/');
  const translated=lang==='en'?sections[section]?.[2]??section:section;
  return [...(lang==='en'?['en']:[]),translated,...rest].filter(Boolean).join('/')+((lang==='en'||section)?'/':'');
}
export function alternatePath(path,lang){
  const [section='',...rest]=path.replace(/^\/|\/$/g,'').split('/');
  if(lang==='es') return Object.hasOwn(sections,section)?localizedPath(path,'en'):null;
  const key=Object.keys(sections).find(k=>sections[k][2]===section);
  return key===undefined?null:localizedPath([key,...rest].filter(Boolean).join('/'),'es');
}
