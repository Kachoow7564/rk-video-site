import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

// コラムの記事。公開中のものを、新しい順に返す（1回の build のあいだは読み込み結果を使い回す）
type Post = Awaited<ReturnType<typeof getCollection<'blog'>>>[number];
let cache: Promise<Post[]> | undefined;
export function posts(): Promise<Post[]> {
  cache ??= getCollection('blog', (p) => !p.data.draft || SITE.showDrafts).then((all) => all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()));
  return cache;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (d: Date) => `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
// 題名に入れた折り返し位置の印（|）を取り除く
export const plain = (title: string) => title.replace(/\|/g, '');
