import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {defineConfig} from 'vite';
import { ROUTE_META, SITEMAP_TABS, SITE_URL } from './src/lib/routeMeta';

const copyPdfJsAssets = () => ({
  name: 'copy-pdfjs-assets',
  closeBundle() {
    const outputRoot = path.resolve(__dirname, 'dist/pdfjs');
    fs.mkdirSync(outputRoot, { recursive: true });
    fs.cpSync(
      path.resolve(__dirname, 'node_modules/pdfjs-dist/cmaps'),
      path.join(outputRoot, 'cmaps'),
      { recursive: true }
    );
    fs.cpSync(
      path.resolve(__dirname, 'node_modules/pdfjs-dist/standard_fonts'),
      path.join(outputRoot, 'standard_fonts'),
      { recursive: true }
    );
  }
});


// 빌드 후 페이지별 HTML을 만듭니다. /bootcamp 같은 주소를 카톡·인스타에 공유하면
// 그 페이지의 제목·설명이 미리보기에 뜨고, 검색엔진도 페이지별로 구분합니다.
const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const routeHtmlAndSitemap = () => ({
  name: 'route-html-and-sitemap',
  closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    const indexPath = path.join(dist, 'index.html');
    if (!fs.existsSync(indexPath)) return;
    const base = fs.readFileSync(indexPath, 'utf8');
    for (const [tab, meta] of Object.entries(ROUTE_META)) {
      if (tab === 'home') continue;
      const url = `${SITE_URL}${meta.path}`;
      const title = escapeAttr(meta.title);
      const description = escapeAttr(meta.description);
      const html = base
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
        .replace(/(<meta name="description" content=")[^"]*(")/, `$1${description}$2`)
        .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
        .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${description}$2`)
        .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
        .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
      const dir = path.join(dist, meta.path.replace(/^\//, ''));
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
    }
    const today = new Date().toISOString().slice(0, 10);
    const urls = SITEMAP_TABS.map((tab) => ROUTE_META[tab]?.path ?? '/')
      .map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
      .join('\n');
    fs.writeFileSync(
      path.join(dist, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
    );
  }
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), copyPdfJsAssets(), routeHtmlAndSitemap()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
