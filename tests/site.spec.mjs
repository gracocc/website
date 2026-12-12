import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';
import { matchesPublication } from '../src/utils/publications.mjs';

test('todas las rutas, anclas y recursos locales',async ({page,request,baseURL})=>{
  const visited=new Set();
  const pending=[baseURL];
  const errors=[];
  const anchors=[];
  const ids=new Map();
  const external=new Set();
  page.on('pageerror', error=>errors.push(error.message));
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()); });
  page.on('request', req=>{
    if(!req.url().startsWith(new URL(baseURL).origin) && /^https?:/.test(req.url())) errors.push(req.url());
  });
  while(pending.length){
    const target=pending.shift();
    if(visited.has(target)) continue;
    visited.add(target);
    expect((await page.goto(target)).status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    ids.set(target, new Set(await page.locator('[id]').evaluateAll(nodes=>nodes.map(node=>node.id))));
    for(const {href,hash} of await page.locator('a[href]:not([download])').evaluateAll(links=>links.map(a=>({href:a.href,hash:a.hash})))){
      if(!href.startsWith(baseURL)){ if(/^https?:/.test(href)) external.add(href); continue; }
      const path=href.split('#')[0];
      if (path.endsWith('.pdf')) {
        expect((await request.head(path)).ok(),path).toBeTruthy();
        continue;
      }
      if(hash) anchors.push({path,id:decodeURIComponent(hash.slice(1))});
      if(!visited.has(path)) pending.push(path);
    }
    const broken=await page.locator('img').evaluateAll(async images=>{
      for (const img of images) img.loading='eager';
      await Promise.allSettled(images.map(img=>img.decode()));
      return images.filter(img=>!img.naturalWidth).map(img=>img.src);
    });
    expect(broken).toEqual([]);
  }
  expect(visited.size).toBeGreaterThanOrEqual(27);
  for(const {path,id} of anchors) expect(ids.get(path)?.has(id), path+'#'+id).toBe(true);
  expect((await request.get('404.html')).ok()).toBeTruthy();
  expect(errors).toEqual([]);
  if(process.env.CHECK_EXTERNAL==='1'){
    const queue=[...external];
    await Promise.all(Array.from({length:4},async()=>{
      while(queue.length){
        const href=queue.shift();
      try { const res=await request.get(href,{timeout:12000}); console.log('EXTERNO',res.status(),href); }
      catch(error){ console.log('EXTERNO ERROR',href,error.message.split('\n')[0]); }
      }
    }));
  }
});

test('menú de 320 px y accesibilidad de páginas principales',async ({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('./');
  const menu=page.getByRole('button',{name:'Menú'});
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('navigation').getByRole('link',{name:'Miembros'}).click();
  await expect(page.getByRole('heading',{name:'Miembros',level:1})).toBeVisible();
  for(const route of ['./','miembros/','eventos/','publicaciones/','contacto/']){
    await page.goto(route);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(violations.map(({id,nodes})=>({id,nodes:nodes.map(n=>n.target)}))).toEqual([]);
  }
});

test('búsqueda y filtros combinados de publicaciones',()=>{
  const item={text:'Cosmología, expansión · García',year:2025,authors:['García'],area:'Cosmología'};
  expect(matchesPublication(item,{search:'expansion',year:'2025',author:'García',area:'Cosmología'})).toBe(true);
  for(const criteria of [{search:'agujeros'},{year:'2024'},{author:'Otra persona'},{area:'Gravitación'}]){
    expect(matchesPublication(item,criteria)).toBe(false);
  }
});

test('capturas de referencia del rediseño',async ({page})=>{
  test.skip(!process.env.SCREENSHOT_DIR,'SCREENSHOT_DIR habilita la captura');
  const folder=process.env.SCREENSHOT_DIR;
  await mkdir(folder,{recursive:true});
  for(const [name,width,height] of [['escritorio',1440,1000],['tableta',820,1050],['movil',390,844]]){
    await page.setViewportSize({width,height});
    for(const [slug,route] of [['inicio','./'],['miembros','miembros/'],['eventos','eventos/'],['publicaciones','publicaciones/']]){
      await page.goto(route);
      await page.evaluate(()=>document.fonts.ready);
      await page.screenshot({path:folder+'/'+slug+'-'+name+'.png',fullPage:true});
    }
  }
});