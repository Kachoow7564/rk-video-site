// ロゴ・ファビコン・本人写真を元データから書き出す。
// 使い方: node scripts/qa/export-self-assets.cjs <元データのフォルダ>
// 元データ（Rocket_W.png, Logo_W.png, DSC01840.jpg, DSC01964.jpg, DSC02021.jpg）はリポジトリに入れない。
const sharp = require('sharp');
const path = require('path');
const src = process.argv[2];
const out = path.join(__dirname, '../../public');
const TEXT = { r: 0xec, g: 0xee, b: 0xed };
const MUTED = { r: 0x85, g: 0x8f, b: 0x8e };
const BG = { r: 0x1b, g: 0x1e, b: 0x1f, alpha: 1 };

// 形はアルファから取り、色はサイトの色に置き換える（区切り線だけ muted）。
async function recolor(file, dividerX) {
  const { data, info } = await sharp(path.join(src, file)).trim().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % info.width;
    const c = dividerX && x >= dividerX[0] * info.width && x < dividerX[1] * info.width ? MUTED : TEXT;
    data[i] = c.r; data[i + 1] = c.g; data[i + 2] = c.b;
  }
  return sharp(data, { raw: info });
}

(async () => {
  const logo = await recolor('Rocket_W.png', [0.24, 0.29]);
  await logo.resize(900, 125, { fit: 'fill' }).png({ compressionLevel: 9 }).toFile(path.join(out, 'images/logo-on-dark.png'));

  for (const [name, size] of [['favicon.png', 64], ['apple-touch-icon.png', 180]]) {
    const mark = await (await recolor('Logo_W.png')).resize(Math.round(size * 0.72)).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
      .composite([{ input: mark, gravity: 'centre' }]).png({ compressionLevel: 9 }).toFile(path.join(out, name));
  }

  const jpg = { quality: 78, mozjpeg: true };
  for (const w of [800, 1400, 1920, 2560])
    await sharp(path.join(src, 'DSC01840.jpg')).resize(w).jpeg(jpg).toFile(path.join(out, `images/about-street-${w}.jpg`));
  // About の写真。現サイトの 16:9 の切り出し（全幅、上から151px、高さ2592px）の中から、
  // PC用の 4:5 とスマホ用の 16:10 を、横位置60%で切り出す（表示枠と同じ比率にして粗さを防ぐ）。
  const crops = { tall: { left: 1521, width: 2074 }, wide: { left: 277, width: 4147 } };
  for (const [kind, widths] of [['tall', [640, 1280]], ['wide', [800, 1400]]])
    for (const w of widths)
      await sharp(path.join(src, 'DSC01964.jpg')).extract({ top: 151, height: 2592, ...crops[kind] }).resize(w).jpeg(jpg)
        .toFile(path.join(out, `images/home-portrait-${kind}-${w}.jpg`));

  // 問い合わせ帯の写真（後ろ姿）。PC用 21:9、スマホ用 4:3。どちらも上の看板の文字を外す。
  // スマホ用は人物を右に寄せる（左下に重ねる Contact の文字と重ならないように）。
  const walk = { wide: { left: 0, top: 850, width: 4608, height: 1975 }, narrow: { left: 0, top: 640, width: 3072, height: 2304 } };
  for (const [kind, widths] of [['wide', [1400, 1920, 2560]], ['narrow', [800, 1200]]])
    for (const w of widths)
      await sharp(path.join(src, 'DSC02021.jpg')).extract(walk[kind]).resize(w).jpeg(jpg)
        .toFile(path.join(out, `images/contact-walk-${kind}-${w}.jpg`));
})();
