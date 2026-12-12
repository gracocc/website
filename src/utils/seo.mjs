import { name, university, email, source } from './site.mjs';
import papers from '../content/publications.json';
import members from '../content/members.json';
import events from '../content/events.json';

const descriptions = {
  '': [
    'GRACOCC es el grupo de física teórica de la Universidad Nacional de Trujillo dedicado a gravitación, cosmología, campos y cuerdas. Conoce su investigación y publicaciones.',
    'GRACOCC at Universidad Nacional de Trujillo studies gravitation, cosmology, fields and strings. Explore its theoretical physics research and publications.'
  ],
  investigacion: [
    'Explora las líneas de gravitación, cosmología y matemáticas del grupo de física teórica GRACOCC de la Universidad Nacional de Trujillo.',
    'Explore gravitation, cosmology and mathematics research at GRACOCC, the theoretical physics group at Universidad Nacional de Trujillo.'
  ],
  publicaciones: [
    'Consulta los artículos científicos con afiliación a GRACOCC en gravitación, cosmología y matemáticas. Descarga las citas en BibTeX o RIS.',
    'Browse gravitation, cosmology and mathematics papers with a GRACOCC affiliation. Download bibliographic citations in BibTeX or RIS.'
  ]
};

export function pageSeo({ title, description, lang, path, canonical, home }) {
  const en = lang === 'en';
  const [section = '', slug] = path.split('/');
  const person = ['miembros','members'].includes(section) && members.find(item => item.slug === slug);
  const event = ['eventos','events'].includes(section) && events.find(item => item.slug === slug);
  const brand = canonical ? { '@id': home + '#gracocc' } : { name, alternateName: 'GRACOCC' };
  const org = {
    '@type': 'Organization', ...brand, name, alternateName: 'GRACOCC', url: home,
    email, sameAs: [source],
    parentOrganization: { '@type': 'CollegeOrUniversity', name: university, url: 'https://www.unitru.edu.pe/' },
    knowsAbout: en ? ['Gravitation','Cosmology','Theoretical physics'] : ['Gravitación','Cosmología','Física teórica']
  };
  const mainEntity = person ? {
    '@type': 'Person', name: person.name, url: canonical,
    sameAs: [person.orcid,person.scholar,person.cti].filter(Boolean), memberOf: brand
  } : event?.start ? {
    '@type': 'Event', name: title, description, startDate: event.start, endDate: event.end,
    url: canonical, location: event.place ? { '@type': 'Place', name: event.place } : undefined
  } : ['publicaciones','publications'].includes(section) ? {
    '@type': 'ItemList',
    itemListElement: papers.map((paper, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'ScholarlyArticle', name: paper.title, url: paper.doi ? 'https://doi.org/' + paper.doi : paper.link || paper.source,
        author: paper.authors.map(name => ({ '@type': 'Person', name })),
        isPartOf: { '@type': 'Periodical', name: paper.journal }, datePublished: String(paper.year) }
    }))
  } : undefined;
  const pageTitle = section ? title + ' | GRACOCC' : en ? 'GRACOCC | Theoretical Physics - UNT' : 'GRACOCC | Física Teórica - UNT';
  const summary = person
    ? [person.name + (en ? ' — GRACOCC researcher profile' : ' — Perfil de investigación en GRACOCC'), description, en ? 'Research and publications.' : 'Investigación y publicaciones.'].filter(Boolean).join('. ')
    : descriptions[section === 'research' ? 'investigacion' : section === 'publications' ? 'publicaciones' : section]?.[en ? 1 : 0] || description;
  return { pageTitle, summary, graph: {
    '@context': 'https://schema.org',
    '@graph': [org, { '@type': 'WebSite', name: 'GRACOCC', url: home, publisher: brand, inLanguage: ['es','en'] },
      { '@type': person ? 'ProfilePage' : ['publicaciones','publications'].includes(section) ? 'CollectionPage' : 'WebPage',
        name: pageTitle, description: summary, url: canonical, inLanguage: lang, publisher: brand, mainEntity }]
  } };
}
