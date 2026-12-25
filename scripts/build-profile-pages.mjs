// Перед збіркою розкладає картки медіа по одному файлу (public/data/profiles/<id>.json) і створює
// public/sitemap-media.xml. Сервер і браузер читають один маленький файл замість кошика на ~1,5 МБ.
// Результат не комітимо: його щоразу створює `pnpm build` із public/data/brand-buckets.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const BUCKETS = 'public/data/brand-buckets';
const OUT = 'public/data/profiles';
const SITE = 'https://atlas.promedia.report';
const PRINT = 'Друковане медіа';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const listed = [];
let total = 0;
for (const file of readdirSync(BUCKETS).sort()) {
  for (const [id, profile] of Object.entries(JSON.parse(readFileSync(`${BUCKETS}/${file}`, 'utf8')))) {
    if (!/^atlas-[a-z0-9-]+$/.test(id) || profile.id !== id) throw new Error(`Некоректний id картки: ${id}`);
    writeFileSync(`${OUT}/${id}.json`, JSON.stringify(profile));
    total++;
    // Перша черга для пошуковиків: чинні онлайн-, теле- й радіомедіа. Суто друковані реєстрації часто
    // майже порожні, тож у sitemap їх поки не додаємо (24.12.2026); сторінки при цьому відкриті.
    const online = profile.media.some((m) => m.categories.some((c) => c !== PRINT));
    // Картки, де замість назви медіа — ім'я підприємця, пошуковикам не пропонуємо.
    const personal = /фізична особа|фізичної особи|(^|\s)фоп\s/i.test(profile.name);
    if (online && !personal && !profile.archived && !profile.community) listed.push(id);
  }
}
// Ліміт Cloudflare Workers — 20 000 файлів на сайт.
if (total > 15000) throw new Error(`Забагато карток для окремих файлів: ${total}`);
const url = (prefix, id) => `${SITE}${prefix}/media/${id}`;
const entry = (id) => `  <url>\n    <loc>${url('', id)}</loc>\n${[['uk', ''], ['en', '/en'], ['crh', '/crh'], ['x-default', '']].map(([l, p]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(p, id)}" />`).join('\n')}\n  </url>`;
writeFileSync('public/sitemap-media.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${listed.map(entry).join('\n')}\n</urlset>\n`);
console.log(`Картки медіа: ${total} файлів, у sitemap — ${listed.length}`);
