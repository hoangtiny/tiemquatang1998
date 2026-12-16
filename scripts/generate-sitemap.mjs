// Tạo public/sitemap.xml và cập nhật robots.txt trước khi build.
// Đặt biến môi trường SITE_URL (ví dụ https://tiem1998.vn) khi build.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const generateSlug = (text) =>
  String(text || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

const dir = path.dirname(fileURLToPath(import.meta.url));
const rawProducts = JSON.parse(fs.readFileSync(path.resolve(dir, '../src/data/products.json'), 'utf8'));
const site = (process.env.SITE_URL || '').replace(/\/$/, '');

if (!site) {
  console.warn('[sitemap] Chưa đặt SITE_URL, bỏ qua tạo sitemap.');
  process.exit(0);
}

const today = new Date().toISOString().slice(0, 10);
const pages = ['/', '/san-pham', '/huong-dan-dat-hang', '/gioi-thieu']; // '/tu-lam-hop-qua' tạm ẩn
const urls = [
  ...pages.map(p => ({ loc: site + p, priority: p === '/' ? '1.0' : '0.8' })),
  ...rawProducts.filter(p => !p.isShell && !p.hidden).map(p => ({ loc: `${site}/san-pham/${generateSlug(p.name)}`, priority: '0.7' })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join('\n') +
  `\n</urlset>\n`;

fs.writeFileSync(path.resolve(dir, '../public/sitemap.xml'), xml);

const robotsPath = path.resolve(dir, '../public/robots.txt');
const robots = fs.readFileSync(robotsPath, 'utf8').replace(/Sitemap:.*/, `Sitemap: ${site}/sitemap.xml`);
fs.writeFileSync(robotsPath, robots);
console.log(`[sitemap] Đã tạo ${urls.length} URL cho ${site}`);
