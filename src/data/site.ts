export const SITE = {
  name: 'RK.Videographer',
  owner: '加藤良輔',
  titleSuffix: '加藤良輔｜RK.Videographer｜横浜の企業VP・セミナー動画制作',
  description:
    '横浜を拠点に、事業者様向けの映像制作を行う加藤良輔（RK.Videographer）のサイトです。企業紹介・採用動画、サービス紹介動画、セミナー・eラーニングの撮影と編集、構成・台本設計をお受けしています。',
  email: 'ryosuke.kato@rk-video.com',
  instagram: 'https://www.instagram.com/ryosuke.kato.vg/',
  // お問い合わせフォームの送り先（Google Apps Script のウェブアプリのURL）。
  // 空のあいだは、フォームの代わりにメールアドレスを案内する。設定手順は gas/README.md
  contactEndpoint: process.env.CONTACT_ENDPOINT || '',
  // Google アナリティクス（GA4）の測定ID（G-XXXXXXXXXX）。空のあいだ、または仮公開中（noindex）は計測タグを出さない
  gaId: process.env.GA_ID || '',
  // 検索エンジンに登録させない（仮公開用）。NOINDEX が 'true' のときだけ有効。
  // 設定が抜けたり書き間違えたりしても、サイト全体が検索から消えないようにしてある（2026-12-20 変更）
  noindex: process.env.NOINDEX === 'true',
  // 下書き（draft: true）のコラムも出す。手元で形を確かめるときだけ SHOW_DRAFTS を 'true' にする。本番では設定していない
  showDrafts: process.env.SHOW_DRAFTS === 'true',
};

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/works/', label: 'Works' },
  { href: '/flow/', label: 'Flow' },
  { href: '/contact/', label: 'Contact' },
];
