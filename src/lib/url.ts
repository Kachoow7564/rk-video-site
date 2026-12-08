// サイト内リンクを base パスに合わせて組み立てる
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path = '/') => `${base}${path.startsWith('/') ? path : `/${path}`}`;

// ページのパスから base を外す（/rk-video-site/works/ → /works/）。正規URLや、メニューの現在地の判定に使う
export const stripBase = (pathname: string) => (base && pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname);
