import { NAV } from '../data/site';
import { posts } from './blog';

// メニューの項目。Blog は、公開中の記事が1本以上あるときだけ Contact の前に出す
export async function navItems() {
  if ((await posts()).length === 0) return NAV;
  const i = NAV.findIndex((n) => n.href === '/contact/');
  return [...NAV.slice(0, i), { href: '/blog/', label: 'Blog' }, ...NAV.slice(i)];
}
