// コラムの記事の置き場所と、記事の冒頭に書く項目の決まり。
// 記事は src/content/blog/ に .md で置く。ファイル名がそのままURLになる（例：seminar-shooting.md → /column/seminar-shooting/）。
// 写真と図は src/content/blog/img/ に置き、記事からは ./img/ファイル名 で指す。
// 図に添え書きを付けるときは、<figure> と <figcaption> で囲む（前後に空行を入れる。書き方は公開済みの記事を参照）。
// 名前が _ で始まるファイル（_template.md）は記事として扱わない。
import { readdirSync, readFileSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SITE } from './data/site';

// 下書きは読み込みの段階で外す（読み込むだけで、記事の写真が公開用の出力に入ってしまうため）
const DIR = './src/content/blog';
const drafts = SITE.showDrafts
  ? []
  : readdirSync(DIR).filter((f) => f.endsWith('.md') && /^draft:\s*true\s*$/m.test(readFileSync(`${DIR}/${f}`, 'utf8').split('\n---')[0]));

const blog = defineCollection({
  loader: glob({ pattern: ['[^_]*.md', ...drafts.map((f) => `!${f}`)], base: DIR }),
  schema: ({ image }) =>
    z.object({
      title: z.string(), // 文節の切れ目を指定したいときは | を入れる（表示されない）
      description: z.string(), // 一覧と検索結果に出る説明。80〜120字
      date: z.coerce.date(), // 公開日
      updated: z.coerce.date().optional(), // 内容を直した日
      draft: z.boolean().default(false), // true のあいだは公開されない
      cover: image().optional(), // 題名の下に出す写真。SNSで共有されたときの画像にもなる
      coverAlt: z.string().optional(), // その写真の説明（見えない人・検索エンジン向け）
    }),
});

export const collections = { blog };
