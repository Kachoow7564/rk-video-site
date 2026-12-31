// 作例の一覧。並び順は Works 一覧の表示順。
// industry が空のものは事実確認待ち。
// summary は「目的・担当・尺」の3行。作り方で伝えたいことがある作例だけ making（制作）を足す。confirmed: true は加藤さんの事実確認済み（2026-12-05）。尺が空のものは表示しない。
export type Video =
  | { provider: 'youtube'; id: string }
  | { provider: 'adobe'; id: string } // Adobe Portfolio に置いた動画。Adobe側のサイトと動画を消すと再生できなくなる
  | { provider: 'file'; src: string; w: number; h: number }; // サイトに直接置いた動画。public/videos/<src>.mp4 と、再生前の画像 <src>.jpg

export type Still = { n: number; w: number; h: number };

// 同じ依頼で作ったほかの動画のまとまり（縦型の3本、登壇者紹介の6本など）。label は動画の下に出す名前
export type Clips = { heading: string; items: { label: string; video: Video }[] };

export type Work = {
  slug: string;
  category: string;
  client: string;
  industry: string;
  oldPath?: string; // 現サイト（Adobe Portfolio）のURL。転送用ページに使う。切り替え後に足した作例にはない
  thumb?: string; // public/images/works/ の画像名（拡張子・幅なし）
  featured?: boolean; // Home に出すもの
  video?: Video;
  short?: Video; // 縦型の短尺版。本編の下に小さく置く
  more?: Clips[]; // 同じ依頼で作ったほかの動画。本編の下に、見出しつきで並べる
  summary?: { purpose: string; making?: string; role: string; period?: string; length: string; credit?: string; confirmed: boolean };
  stills: Still[]; // public/images/works/<slug>/<n>-800.jpg, <n>-1600.jpg
};

// 動画から切り出した場面写真。上下の黒帯を切ってあるので、作例ごとに縦横比が違う。
// h はその作例で揃える高さ（1600px 幅のとき）。表示はこの比率で切りそろえる。
const wide = (count: number, h = 900): Still[] => Array.from({ length: count }, (_, i) => ({ n: i + 1, w: 1600, h }));

export const WORKS: Work[] = [
  {
    slug: 'abcom',
    category: 'プロモーション・サービス紹介',
    client: '株式会社アクティブ・ブレインズ',
    industry: 'コミュニケーション機器',
    thumb: 'abcom',
    featured: true,
    video: { provider: 'file', src: 'abcom-long', w: 1920, h: 1080 },
    short: { provider: 'file', src: 'abcom-short', w: 1080, h: 1920 },
    summary: {
      purpose: '騒がしい現場でも会話できる骨伝導インカム「ABCom」の使用感を、塗装の作業現場で実際に使う様子で伝える',
      role: '企画、構成、撮影、編集、製品アニメーション（3Dデータは先方提供）、商品写真の撮影',
      length: '約1分30秒（縦型の短尺版は約30秒）',
      credit: '株式会社佐野塗装店', // 掲載は佐野様の許諾済み（2026-10-20 アクティブ・ブレインズ伊勢様のメール）
      confirmed: true,
    },
    // 1枚目は冒頭の製品CG
    stills: wide(5),
  },
  {
    slug: 'kitahara-academy',
    category: 'プロモーション映像', // 呼び方は加藤さんの指定（2026-12-31）。「入会案内」とは書かない
    client: '北原孝彦アカデミー',
    industry: '',
    thumb: 'kitahara-academy',
    video: { provider: 'file', src: 'kitahara-academy', w: 1920, h: 1080 },
    // Web・SNSでの掲載は許諾済み（2026-12-31 加藤さん確認）。受講生お一人が大きく写るコマは静止画に使わない
    summary: {
      purpose: '北原孝彦アカデミーを、北原さんの講義の声で紹介する',
      making:
        '画面の文字も講義の言葉から選びました。場面はほぼすべて切り替えるだけでつなぎ、終盤は北原さんの眼差しに比重を置いています。',
      role: '構成、撮影の一部、編集',
      period: '2026年8月',
      length: '約1分30秒',
      confirmed: true,
    },
    stills: wide(4, 680),
  },
  {
    slug: 'hitotoshite',
    category: '企業紹介・採用',
    client: '株式会社ひととして',
    industry: '飲食・農業・福祉',
    oldPath: '/16989de0484b63',
    thumb: 'hitotoshite',
    featured: true,
    video: { provider: 'adobe', id: 'MUwTdezWRqx' },
    // 同じ依頼で作った縦型3本。掲載は先方の了承に含まれる（2026-12-23 加藤さん確認。利用者の方は映っていない）
    more: [
      {
        heading: '各事業の縦型動画',
        items: [
          { label: 'ひつじの輪｜就労支援事業所の利用者募集', video: { provider: 'file', src: 'hitotoshite-hitsujinowa', w: 1080, h: 1920 } },
          { label: 'ペーターズカレー｜カレー店', video: { provider: 'file', src: 'hitotoshite-peters-curry', w: 1080, h: 1920 } },
          { label: '羊と鹿とときどき猪｜ジンギスカン店', video: { provider: 'file', src: 'hitotoshite-hitsuji-shika-inoshishi', w: 720, h: 1280 } },
        ],
      },
    ],
    summary: {
      purpose: '千葉・成田で羊の牧場をつくる取り組みを、事業紹介として伝える',
      role: '代表インタビューと牧場の撮影、構成、編集',
      length: '約1分',
      confirmed: true,
    },
    stills: wide(5, 690),
  },
  {
    slug: 'sharevalue',
    category: 'プロモーション・サービス紹介',
    client: 'シェアバリュー',
    industry: '不動産',
    oldPath: '/16983e09d361bb',
    thumb: 'sharevalue',
    featured: true,
    video: { provider: 'adobe', id: 'CIWAoaKaYFp' },
    summary: {
      purpose: '不動産売却のサービスを、比較検討中のお客様に説明する（営業の説明、LP、LINE配信で使用）',
      role: '撮影、編集、台本への助言、出演者の手配',
      length: '約5分30秒',
      confirmed: true,
    },
    stills: wide(4),
  },
  {
    slug: 'conference-2025-op',
    category: 'イベント映像',
    client: '起業家カンファレンス2025',
    industry: '',
    oldPath: '/op2025',
    thumb: 'conference-2025-op',
    video: { provider: 'adobe', id: '2iFKeDfJJzT' },
    // 登壇者紹介6本（各16秒）と、エンディング（57秒）。お名前の表示は加藤さんの指示（2026-12-23）
    more: [
      {
        heading: '登壇者紹介',
        items: [
          { label: '須山彰人さん', video: { provider: 'file', src: 'conference-2025-intro-1', w: 1280, h: 720 } },
          { label: '丸地かなさん', video: { provider: 'file', src: 'conference-2025-intro-2', w: 1280, h: 720 } },
          { label: '安井百合子さん', video: { provider: 'file', src: 'conference-2025-intro-3', w: 1280, h: 720 } },
          { label: '川邊耕司さん', video: { provider: 'file', src: 'conference-2025-intro-4', w: 1280, h: 720 } },
          { label: '荻原空さん', video: { provider: 'file', src: 'conference-2025-intro-5', w: 1280, h: 720 } },
          { label: '小松ことみさん', video: { provider: 'file', src: 'conference-2025-intro-6', w: 1280, h: 720 } },
        ],
      },
      {
        heading: 'エンディング',
        items: [{ label: 'エンディング', video: { provider: 'file', src: 'conference-2025-ed', w: 1280, h: 720 } }],
      },
    ],
    summary: {
      purpose: '会場の幕開けをつくるオープニング、登壇する起業家の紹介、次回を予告するエンディング',
      making: 'エンディングは、事前に撮影した次回予告のシーンが主です。大枠を先に編集しておき、当日撮影した登壇者のカットを加えて、当日に書き出しました。',
      role: '撮影、編集',
      length: 'オープニング 約1分、登壇者紹介 各約16秒、エンディング 約1分',
      confirmed: true,
    },
    stills: wide(5, 690),
  },
  {
    slug: 'matsushita-megumi',
    category: '対談・インタビュー',
    client: '松下めぐみの無意識革命',
    industry: '',
    oldPath: '/1698e7020bedb2',
    thumb: 'matsushita-megumi',
    video: { provider: 'youtube', id: 'Kv4iQea2Uw0' },
    summary: {
      purpose: 'YouTubeチャンネルの対談回',
      role: '撮影',
      length: '',
      confirmed: true,
    },
    stills: wide(4),
  },
  {
    slug: 'the-shift-ed',
    category: 'イベント映像',
    client: '起業家カンファレンス-THE SHIFT',
    industry: '',
    oldPath: '/ed-the-shift',
    thumb: 'the-shift-ed',
    video: { provider: 'adobe', id: 'Mjn7zLIyBq6' },
    // オープニング（約1分20秒）と登壇者紹介8本（各20秒）。お名前の表示は加藤さんの指示（2026-12-23）
    more: [
      {
        heading: 'オープニングと登壇者紹介',
        items: [
          { label: 'オープニング', video: { provider: 'file', src: 'the-shift-op', w: 1280, h: 720 } },
          { label: '高橋奈央子さん', video: { provider: 'file', src: 'the-shift-01', w: 1280, h: 720 } },
          { label: '星乃ろみさん', video: { provider: 'file', src: 'the-shift-02', w: 1280, h: 720 } },
          { label: '岸野まきさん', video: { provider: 'file', src: 'the-shift-03', w: 1280, h: 720 } },
          { label: '大田香織さん', video: { provider: 'file', src: 'the-shift-04', w: 1280, h: 720 } },
          { label: '小松さやかさん', video: { provider: 'file', src: 'the-shift-05', w: 1280, h: 720 } },
          { label: 'あめくさん', video: { provider: 'file', src: 'the-shift-06', w: 1280, h: 720 } },
          { label: '須山彰人さん', video: { provider: 'file', src: 'the-shift-07', w: 1280, h: 720 } },
          { label: '三浦ゆりさん', video: { provider: 'file', src: 'the-shift-08', w: 1280, h: 720 } },
        ],
      },
    ],
    summary: {
      purpose: '開会時のオープニング、登壇者の紹介、当日の様子を閉会時に上映するエンディング',
      making: 'エンディングは当日の撮って出しです。事前に大枠を編集しておき、当日撮影した登壇者のカットを入れて書き出しました。',
      role: '撮影、編集、当日の上映',
      length: 'オープニング 約1分20秒、登壇者紹介 各約20秒、エンディング 約1分20秒',
      confirmed: true,
    },
    stills: wide(5, 685),
  },
  {
    slug: 'wevima',
    category: '事業紹介',
    client: '株式会社WEVIMA',
    industry: 'YouTube運用代行',
    oldPath: '/vpwevima',
    thumb: 'wevima',
    video: { provider: 'adobe', id: '3axCbUvnYZL' },
    summary: {
      purpose: 'YouTube運用代行サービスと、その背景にある広告業界での経験を伝える',
      role: '撮影、編集',
      length: '約1分',
      confirmed: true,
    },
    stills: wide(4, 780),
  },
  {
    slug: 'shinigami-to-ningen',
    category: '劇場撮影',
    client: '死神と人間',
    industry: '舞台',
    oldPath: '/169841f8c92571',
    thumb: 'shinigami-to-ningen',
    video: { provider: 'adobe', id: 'J2qC7yShq_3' },
    summary: {
      purpose: '観客参加型の舞台公演を紹介する映像',
      role: '劇場での撮影、編集',
      length: '約1分40秒',
      confirmed: true,
    },
    stills: wide(4, 700),
  },
  {
    slug: 'portrait',
    category: 'Photo',
    client: 'Portrait',
    industry: '',
    oldPath: '/portrait',
    thumb: 'portrait',
    stills: [
      { n: 1, w: 1600, h: 2400 },
      { n: 2, w: 1600, h: 2400 },
      { n: 3, w: 1600, h: 2400 },
      { n: 9, w: 1600, h: 1067 },
      { n: 10, w: 1600, h: 1067 },
      { n: 4, w: 1600, h: 1067 },
      { n: 5, w: 1600, h: 1067 },
      { n: 6, w: 1600, h: 1067 },
      { n: 7, w: 1600, h: 1067 },
      { n: 8, w: 1600, h: 1067 },
    ],
  },
];

export const workLabel = (w: Work) => `${w.category}｜${w.client}`;
