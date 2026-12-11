import { defineConfig } from 'astro/config';
import { WORKS } from './src/data/works.ts';

// 仮公開（ユーザー名.github.io/リポジトリ名/）ではサブフォルダ、独自ドメインでは /
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');

// 現サイト（Adobe Portfolio）のURLから、新しいページへ転送する
const redirects = Object.fromEntries(
  [['/home', '/'], ['/about-1', '/about/'], ...WORKS.filter((w) => w.oldPath).map((w) => [w.oldPath, `/works/${w.slug}/`])].map(([from, to]) => [from, base + to]),
);

export default defineConfig({
  site: 'https://rk-video.com',
  base: base || '/',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  redirects,
});
