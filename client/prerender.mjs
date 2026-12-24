// Writes one finished HTML file per page, plus the sitemap, so search engines and link previews get real content.
import fs from 'node:fs';
import path from 'node:path';
import { findPage, headFor, pages, render, sitemap } from './dist-ssr/entry-server.js';

// The styles go inside each page and the main font is requested straight away, so text shows on the first response.
const font = fs.readdirSync('dist/assets').find((f) => /^archivo-latin-wdth-normal.*woff2$/.test(f));
const template = fs.readFileSync('dist/index.html', 'utf8').replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) =>
  `<link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />\n    <style>${fs.readFileSync(`dist${href}`, 'utf8')}</style>`);
if (!font || template.includes('rel="stylesheet"')) throw new Error('The main font or the styles were not found in the build');
const head = /<!--head-->[\s\S]*<!--\/head-->/;
if (!template.includes('<!--app-->') || !head.test(template)) throw new Error('index.html is missing its <!--app--> or <!--head--> markers');

for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const p of pages) {
    if (seen.has(p[key])) throw new Error(`${p.path} and ${seen.get(p[key])} have the same ${key}`);
    if (p[key].length > (key === 'title' ? 60 : 160)) throw new Error(`${p.path}: ${key} is too long for Google (${p[key].length} characters)`);
    seen.set(p[key], p.path);
  }
}

const write = (file, url) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, template.replace(head, () => headFor(findPage(url))).replace('<!--app-->', () => render(url)));
};
for (const p of pages) write(p.path === '/' ? 'dist/index.html' : `dist${p.path}.html`, p.path);
write('dist/404.html', '/404');
fs.writeFileSync('dist/sitemap.xml', sitemap());
fs.rmSync('dist-ssr', { recursive: true });
console.log(`Prerendered ${pages.length} pages`);
