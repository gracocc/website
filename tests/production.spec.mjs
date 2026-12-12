import { expect, test } from '@playwright/test';

test('metadatos públicos, sitemap, idiomas y aislamiento de la revisión', async ({ page, request, baseURL }) => {
  test.skip(process.env.GRACOCC_REVIEW === '1', 'Solo aplica a producción');
  const configuredOrigin = process.env.SITE_URL;
  const root = configuredOrigin && new URL(new URL(baseURL).pathname, configuredOrigin).href;
  const robots = await (await request.get('robots.txt')).text();
  expect(robots).toContain('Allow: /');
  expect(robots).not.toContain('Disallow: /');
  if (root) {
    expect(robots).toContain('Sitemap: ' + root + 'sitemap-index.xml');
    const sitemap = await (await request.get('sitemap-0.xml')).text();
    for (const route of ['', 'en/', 'publicaciones/', 'en/publications/']) {
      expect(sitemap).toContain('<loc>' + root + route + '</loc>');
    }
    expect(sitemap).not.toMatch(/revision-recursos|original-resources|\/buscar\/|\/search\/|localhost/);
    const image = await request.get('og-cover.png');
    expect(image.status()).toBe(200);
    expect(Number(image.headers()['content-length'])).toBeLessThan(1000000);
  }
  const summaries = new Set();
  for (const [route, other, lang, type] of [
    ['', 'en/', 'es', 'WebPage'], ['en/', '', 'en', 'WebPage'],
    ['publicaciones/', 'en/publications/', 'es', 'CollectionPage'],
    ['en/publications/', 'publicaciones/', 'en', 'CollectionPage'],
    ['miembros/carlos-edgardo-rodriguez-benites/', 'en/members/carlos-edgardo-rodriguez-benites/', 'es', 'ProfilePage']
  ]) {
    await page.goto(route || './');
    const head = page.locator('head');
    await expect(head.locator('meta[name=robots]')).toHaveCount(0);
    await expect(head.locator('meta[name=citation_title]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    summaries.add(await head.locator('meta[name=description]').getAttribute('content'));
    const schema = JSON.parse(await head.locator('script[type="application/ld+json"]').textContent());
    expect(schema['@graph'].at(-1)['@type']).toBe(type);
    if (root) {
      await expect(head.locator('link[rel=canonical]')).toHaveAttribute('href',root + route);
      await expect(head.locator(`link[hreflang=${lang === 'es' ? 'en' : 'es'}]`)).toHaveAttribute('href',root + other);
      await expect(head.locator('meta[property="og:image"]')).toHaveAttribute('content',root + 'og-cover.png');
      await expect(head.locator('meta[name="twitter:image"]')).toHaveAttribute('content',root + 'og-cover.png');
      await expect(head.locator('meta[name="twitter:title"]')).toHaveAttribute('content',await page.title());
      await expect(head.locator('meta[name="twitter:description"]')).toHaveAttribute('content',await head.locator('meta[name=description]').getAttribute('content'));
    } else {
      await expect(head.locator('link[rel=canonical]')).toHaveCount(0);
    }
  }
  expect(summaries.size).toBe(5);
  expect((await request.get('revision-recursos/')).status()).toBe(404);
});
