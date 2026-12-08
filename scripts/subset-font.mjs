// build の後に実行する。
// 生成された HTML から class="display" の要素の文字を集め、
// 明朝フォントをその文字だけに絞って dist/fonts/display.woff2 に書き出す。
// 文言を変えたり作例やブログ記事を足したりしても、build のたびに作り直される。
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import subsetFont from 'subset-font';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SOURCE = new URL('../fonts-src/ShipporiMincho-SemiBold.ttf', import.meta.url).pathname;

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(path)));
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}

const chars = new Set();
for (const file of await htmlFiles(DIST)) {
  const root = parse(await readFile(file, 'utf8'));
  for (const el of root.querySelectorAll('.display')) {
    for (const ch of el.textContent) chars.add(ch);
  }
}

const text = [...chars].join('');
const subset = await subsetFont(await readFile(SOURCE), text, { targetFormat: 'woff2' });
await mkdir(join(DIST, 'fonts'), { recursive: true });
await writeFile(join(DIST, 'fonts', 'display.woff2'), subset);
console.log(`display font: ${chars.size} 文字, ${(subset.length / 1024).toFixed(1)} KB`);
