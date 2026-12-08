const sharp = require('sharp');
const fs = require('fs'); const path = require('path');
const SRC = process.argv[2], OUT = process.argv[3];
const thumbs = { 'conference-2025-op': '4.jpg', hitotoshite: '3.jpg', 'matsushita-megumi': '5.png', sharevalue: '4.jpg', 'shinigami-to-ningen': '4.jpg', 'the-shift-ed': '4.jpg', wevima: '3.jpg', portrait: '3.jpg' };
// 場面転換の途中で、左に白い帯が入っているコマ。帯を切り、ほかの場面写真と同じ縦横比に切りそろえる
const cutLeft = { 'the-shift-ed/4.jpg': 292 };
const skip = { 'matsushita-megumi': ['4.png'], sharevalue: ['1.jpg', 'cover.jpg'], wevima: ['1.jpg', 'cover.jpg'], portrait: [] };
async function active(file) {
  const { data, info } = await sharp(file).greyscale().resize(320, null).raw().toBuffer({ resolveWithObject: true });
  const rows = [];
  for (let y = 0; y < info.height; y++) { let t = 0; for (let x = 0; x < info.width; x++) t += data[y * info.width + x]; rows.push(t / info.width); }
  // 文字の入った黒帯も帯として扱う：行の平均が暗い行を上下から削る
  const dark = (v) => v < 14;
  let top = 0, bot = info.height - 1;
  while (top < info.height && dark(rows[top])) top++;
  while (bot > top && dark(rows[bot])) bot--;
  // 下の黒帯に字幕がある場合：下端から見て暗い行が続く区間を探す
  for (let y = Math.floor(info.height * 0.7); y < bot; y++) { if (rows[y] < 14 && rows[y + 1] < 14 && rows[y + 2] < 14) { bot = y - 1; break; } }
  const m = await sharp(file).metadata(); const k = m.width / info.width;
  const t = Math.round(top * k), h = Math.round((bot - top + 1) * k);
  if (h > m.height * 0.97) return null;
  return { left: 0, top: t, width: m.width, height: h };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [slug, file] of Object.entries(thumbs)) {
    const src = path.join(SRC, slug, file); let box = slug === 'portrait' ? { left: 0, top: 700, width: 3840, height: 1920 } : await active(src); if (slug === 'sharevalue') { const m0 = await sharp(src).metadata(); box = { left: 0, top: 0, width: m0.width, height: Math.round(m0.height * 0.84) }; }
    if (cutLeft[slug + '/' + file]) { const c = cutLeft[slug + '/' + file]; box = { ...box, left: c, width: box.width - c }; }
    if (slug === 'wevima') { const cut = Math.round(box.height * 0.06); box = { ...box, top: box.top + cut, height: box.height - cut }; }
    for (const w of [640, 1200]) {
      await (box ? sharp(src).extract(box) : sharp(src)).resize(w, Math.round(w / 2), { fit: 'cover', position: ({ 'shinigami-to-ningen': 'west', 'matsushita-megumi': 'north', sharevalue: 'north', wevima: 'south' })[slug] || 'centre' }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(OUT, `${slug}-${w}.jpg`));
    }
    const files = fs.readdirSync(path.join(SRC, slug)).filter(f => !f.startsWith('cover') && !(skip[slug] || []).includes(f)).sort();
    fs.mkdirSync(path.join(OUT, slug), { recursive: true });
    const meta = [];
    let i = 0;
    for (const f of files) {
      i++;
      const fp = path.join(SRC, slug, f); const b2 = slug === 'portrait' ? null : await active(fp); const m = b2 || await sharp(fp).metadata();
      for (const w of [800, 1600]) {
        const c = cutLeft[slug + '/' + f];
        await (c ? sharp(fp).extract({ ...b2, left: c, width: b2.width - c }).resize(w, Math.round(w * b2.height / b2.width), { fit: 'cover' }) : (b2 ? sharp(fp).extract(b2) : sharp(fp)).resize({ width: w, withoutEnlargement: true })).jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(OUT, slug, `${i}-${w}.jpg`));
      }
      meta.push({ n: i, w: 1600, h: Math.round(1600 * m.height / m.width) });
    }
    console.log(slug, JSON.stringify(meta));
  }
})();
