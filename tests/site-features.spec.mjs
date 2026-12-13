import {readFile} from 'node:fs/promises';
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('profiles and catalogue export complete BibTeX and RIS citations',async ({page})=>{
  await page.goto('miembros/carlos-edgardo-rodriguez-benites/');
  await expect(page.getByRole('heading',{name:'Publicaciones vinculadas'})).toBeVisible();
  await expect(page.locator('.profile-publications li')).toHaveCount(4);
  for(const label of ['BibTeX','RIS']){
    const [exported]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:label,exact:true}).first().click()]);
    const citation=await readFile(await exported.path(),'utf8');
    expect(citation).toContain('Carlos Rodriguez-Benites');
    expect(citation).toMatch(/10\.[0-9]+\//);
    expect(citation.startsWith(label==='BibTeX'?'@article{':'TY  - JOUR')).toBe(true);
  }
  await page.locator('.profile-publications li > a').first().click();
  await expect(page.locator('.publication'+new URL(page.url()).hash)).toBeVisible();
  await expect(page.locator('.publication-profiles').first().getByRole('link',{name:'Carlos Edgardo Rodriguez Benites'})).toBeVisible();
});

async function revealHomeHeader(page) {
  const header = page.locator('.site-head-home');
  const bounds = await header.boundingBox();
  await page.mouse.move(bounds.x + 8, bounds.y + 4);
  await expect(header).toHaveCSS('opacity', '1');
}

test('the header searches in place in Spanish and English',async ({page})=>{
  await page.goto('./');
  await revealHomeHeader(page);
  const search=page.locator('.quick-search');
  await search.locator('summary').click();
  const input=search.getByRole('searchbox');
  await input.fill('Katherine Santos');
  await expect(search.getByRole('link',{name:'Katherine Emilia Santos Cortijo'})).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await input.press('Escape');
  await expect(search).not.toHaveAttribute('open','');
  await page.locator('.header-tools').getByRole('link',{name:'English',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await revealHomeHeader(page);
  await search.locator('summary').click();
  await input.fill('Quantum Information');
  await expect(search.getByRole('link',{name:'Introduction to Quantum Information',exact:true})).toBeVisible();
});

test('the light palette stays active and the English switch keeps the current profile',async ({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.addInitScript(() => localStorage.setItem('gracocc-theme', 'dark'));
  await page.goto('miembros/fredy-medina-gamboa/');
  const locale=page.locator('.header-tools');
  await expect(locale.getByRole('button',{name:/modo oscuro|dark mode/i})).toHaveCount(0);
  await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
  await locale.getByRole('link',{name:'English',exact:true}).click();
  await expect(page).toHaveURL(/\/en\/members\/fredy-medina-gamboa\/$/);
  await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
  await expect(page.getByRole('heading',{name:'Linked publications'})).toBeVisible();
  const report=await new AxeBuilder({page}).withRules(['color-contrast']).analyze();
  expect(report.violations.map(v=>v.nodes.map(n=>n.target))).toEqual([]);
  await locale.getByRole('link',{name:'Español',exact:true}).click();
  await expect(page).toHaveURL(/\/miembros\/fredy-medina-gamboa\/$/);
  await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
  await page.goto('en/');
  await revealHomeHeader(page);
  await expect(page.locator('.header-tools').getByRole('link',{name:'Español',exact:true})).toBeVisible();
  await page.locator('.header-tools').getByRole('link',{name:'Español',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','es');
  await page.goto('en/former-members/');
  await expect(page.getByRole('heading',{name:'Former members'})).toBeVisible();
});