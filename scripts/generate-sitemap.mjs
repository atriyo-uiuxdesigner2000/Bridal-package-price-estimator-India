import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const CITIES_FILE = path.join(ROOT, 'src', 'data', 'citiesData.ts');
const PACKAGES_FILE = path.join(ROOT, 'src', 'data', 'packagesData.ts');
const OUTPUT_FILE = path.join(ROOT, 'public', 'sitemap.xml');
const BASE_URL = 'https://saajquote.com';

function extractSlugs(fileContent) {
  const matches = [...fileContent.matchAll(/slug:\s*'([a-z0-9-]+)'/g)];
  return matches.map((m) => m[1]);
}

function generateSitemap() {
  const citiesSrc = fs.readFileSync(CITIES_FILE, 'utf8');
  const packagesSrc = fs.readFileSync(PACKAGES_FILE, 'utf8');

  const citySlugs = extractSlugs(citiesSrc);
  const packageSlugs = extractSlugs(packagesSrc);
  const today = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: `${BASE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    ...citySlugs.map((slug) => ({
      loc: `${BASE_URL}/bridal-makeup-cost/${slug}`,
      priority: '0.9',
      changefreq: 'monthly',
    })),
    ...packageSlugs.map((slug) => ({
      loc: `${BASE_URL}/packages/${slug}`,
      priority: '0.85',
      changefreq: 'monthly',
    })),
    { loc: `${BASE_URL}/studio/glam-by-riya`, priority: '0.7', changefreq: 'weekly' },
    { loc: `${BASE_URL}/about`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${BASE_URL}/privacy`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${BASE_URL}/disclaimer`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${BASE_URL}/contact`, priority: '0.4', changefreq: 'monthly' },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, xml, 'utf8');
  console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
}

generateSitemap();
