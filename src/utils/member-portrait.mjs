import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {reviewImage,reviewMedia} from './review.mjs';

export function memberPortrait(slug) {
  for (const extension of ['avif','webp','png','jpg','jpeg']) {
    const local = 'assets/members/'+slug+'.'+extension;
    if (existsSync(join(process.cwd(),'public',local))) return {local};
  }
  const archived = reviewMedia.members[slug];
  return reviewImage(archived) ? {archived} : undefined;
}
