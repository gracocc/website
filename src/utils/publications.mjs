export const fold = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function matchesPublication(item, criteria){
  const query=fold(criteria.search).trim();
  return (!query || fold(item.text).includes(query))
    && (!criteria.year || String(item.year)===String(criteria.year))
    && (!criteria.author || item.authors.includes(criteria.author))
    && (!criteria.area || item.area===criteria.area);
}