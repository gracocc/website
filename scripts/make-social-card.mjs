import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { socialCover } from '../src/utils/social-cover.mjs';

const root = new URL('../', import.meta.url);
const fromRoot = path => fileURLToPath(new URL(path, root));
const media = JSON.parse(await readFile(fromRoot('src/content/review-media.json'), 'utf8'));
const { width, height, path } = socialCover;
const logoPath = process.argv[2] ?? fromRoot('public/logotipo.png');

// The central square spans 630 pixels. Keep the full logo inside it.
const margin = 40;
const logo = await sharp(logoPath)
  .resize({ width: height - 2 * margin, height: height - 2 * margin, fit: 'inside', withoutEnlargement: true })
  .png()
  .toBuffer();

const background = await sharp(fromRoot('migration/review/' + media.backdrop))
  .resize(width, height, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 0.65 })
  .toBuffer();

await sharp(background)
  .composite([{ input: logo, gravity: 'centre' }])
  .png({ compressionLevel: 9, palette: true, colours: 256 })
  .toFile(fromRoot('public/' + path));
