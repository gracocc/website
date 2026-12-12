import { test, expect } from '@playwright/test';

test('los controles del catálogo filtran registros en el navegador', async ({page, baseURL}) => {
  await page.route(new URL('publicaciones/', baseURL).href, async route => {
    const response = await route.fetch();
    // La compilación de producción no contiene estos registros de prueba.
    const fixture = [
      ['2025', 'García', 'Cosmología', 'Expansión en el modelo A'],
      ['2024', 'Paz', 'Gravitación', 'Gravedad en el modelo B'],
    ];
    let html = (await response.text()).replace(/<article class="card publication"[\s\S]*?<\/article>/g, '');
    for (const [name, values] of [
      ['year', fixture.map(row => row[0])],
      ['author', fixture.map(row => row[1])],
      ['area', fixture.map(row => row[2])],
    ]) {
      const pattern = new RegExp('(<select name="' + name + '">[^<]*<option[^>]*>[^<]*</option>)');
      html = html.replace(pattern, '$1' + values.map(value => '<option>' + value + '</option>').join(''));
    }
    const records = fixture.map(([year, author, area, title]) =>
      '<article class="publication" data-search="'+title+' '+author+'" data-year="' + year + '" data-authors=\'[ "' + author + '" ]\' data-area="' + area + '">' + title + '</article>'
    );
    html = html.replace('</main>', records.join('') + '</main>');
    await route.fulfill({response, body: html});
  });
  await page.goto('publicaciones/');
  const matches = page.locator('.publication:visible');
  await expect(matches).toHaveCount(2);
  await page.getByRole('searchbox',{name:'Búsqueda',exact:true}).fill('expansion');
  await expect(matches).toHaveText('Expansión en el modelo A');
  await page.getByLabel('Año').selectOption('2024');
  await expect(matches).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('No se encontraron publicaciones.');
  await page.getByRole('searchbox',{name:'Búsqueda',exact:true}).fill('');
  await page.getByLabel('Autor').selectOption('Paz');
  await page.getByLabel('Área').selectOption('Gravitación');
  await expect(matches).toHaveText('Gravedad en el modelo B');
  await page.getByLabel('Área').selectOption('Cosmología');
  await expect(matches).toHaveCount(0);
});
test('la búsqueda real solo usa los autores afiliados a GRACOCC', async ({page}) => {
  await page.goto('publicaciones/');
  const options = page.getByLabel('Autor').locator('option');
  const areas = page.getByLabel('Área').locator('option');
  await expect(areas).toHaveText(['Todas','Cosmología','Gravitación','Matemáticas']);
  await expect(options).toContainText(['Carlos Rodriguez-Benites']);
  expect(await options.allTextContents()).not.toContain('Giovanni Otalora');
  await page.getByRole('searchbox',{name:'Búsqueda',exact:true}).fill('Giovanni Otalora');
  await expect(page.locator('.publication:visible')).toHaveCount(0);
  await page.getByRole('searchbox',{name:'Búsqueda',exact:true}).fill('Carlos Rodriguez-Benites');
  await expect(page.locator('.publication:visible')).toHaveCount(4);
  await page.getByRole('searchbox',{name:'Búsqueda',exact:true}).fill('');
  await page.getByLabel('Área').selectOption('Matemáticas');
  await expect(page.locator('.publication:visible')).toHaveCount(5);
});
