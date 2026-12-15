import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import media from '../src/content/review-media.json' with { type:'json' };

const sha256 = data => createHash('sha256').update(data).digest('hex');

test('las imágenes coinciden con sus hashes y el PDF se limita a la revisión',async ({page,request,baseURL})=>{
  const review=process.env.GRACOCC_REVIEW==='1';
  await page.goto('./');
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href', /\/favicon\.png$/);
  expect((await request.get('favicon.png')).ok()).toBe(true);
  if(!review){
    const imagesEnabled=process.env.GRACOCC_PUBLIC_IMAGES!=='0';
    if(imagesEnabled){
      await expect(page.locator('.observatory-poster img')).toHaveAttribute('src', /\/assets\/observatory\/singularidad-desktop\.webp$/);
      expect((await request.get('logotipo.png')).ok()).toBe(true);
      for(const asset of ['singularidad-movil.webp','singularidad-desktop.webp','acrecion.webp']){
        expect((await request.get('assets/observatory/'+asset)).ok(),asset).toBe(true);
      }
      await Promise.all(media.images.map(async ({file})=>{
        const response=await request.get('assets/revision/'+file);
        expect(response.status(),file).toBe(200);
        expect(sha256(await response.body()),file).toBe(file.split('.')[0]);
      }));
    } else {
      await expect(page.locator('img[src*="assets/revision"]')).toHaveCount(0);
    }
    expect((await request.get('assets/revision/'+media.resolution)).status()).toBe(404);
    expect((await request.get('revision-recursos/')).status()).toBe(404);
    return;
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, nofollow');
  await expect(page.locator('.site-logo img')).toBeVisible();
  await expect(page.locator('footer a[href*="revision-recursos"]')).toHaveCount(0);
  await page.goto('revision-recursos/');
  await expect(page.locator('.review-gallery img')).toHaveCount(media.images.length);
  const files=[...media.images.map(item=>item.file),media.resolution];
  await Promise.all(Array.from({length:4},async()=>{
    while(files.length){
      const file=files.pop();
      const expected=file.split('.')[0];
      const local=await readFile(new URL('../migration/review/'+file,import.meta.url));
      const response=await fetch(new URL('assets/revision/'+file,baseURL),{signal:AbortSignal.timeout(10000)});
      expect(response.ok,file).toBe(true);
      expect(sha256(local),file).toBe(expected);
      expect(sha256(Buffer.from(await response.arrayBuffer())),file).toBe(expected);
    }
  }));
});