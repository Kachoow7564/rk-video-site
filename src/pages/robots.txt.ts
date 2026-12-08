// /robots.txt。仮公開中（noindex）は、各ページの noindex を検索エンジンに読ませるために巡回は止めず、サイトマップの案内だけ外す。
import type { APIRoute } from 'astro';
import { SITE } from '../data/site';

export const GET: APIRoute = () => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (!SITE.noindex) lines.push('', 'Sitemap: https://rk-video.com/sitemap.xml');
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
