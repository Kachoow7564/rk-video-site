// 検索エンジンに渡すページの一覧（/sitemap.xml）。作例や記事を足すと自動で増える。
// 旧URLからの転送用ページと 404 は載せない。
import type { APIRoute } from 'astro';
import { WORKS } from '../data/works';
import { posts, isoDate } from '../lib/blog';

const ORIGIN = 'https://rk-video.com';

export const GET: APIRoute = async () => {
  const list = await posts();
  const pages: { path: string; lastmod?: string }[] = [
    { path: '/' },
    { path: '/about/' },
    { path: '/works/' },
    ...WORKS.map((w) => ({ path: `/works/${w.slug}/` })),
    ...(list.length ? [{ path: '/column/', lastmod: isoDate(list[0].data.updated ?? list[0].data.date) }] : []),
    ...list.map((p) => ({ path: `/column/${p.id}/`, lastmod: isoDate(p.data.updated ?? p.data.date) })),
    { path: '/flow/' },
    { path: '/contact/' },
    { path: '/privacy/' },
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => `  <url><loc>${ORIGIN}${p.path}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
