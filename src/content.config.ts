// ブログ記事の置き場所と、記事の冒頭に書く項目の決まり。
// 記事は src/content/blog/ に .md で置く。ファイル名がそのままURLになる（例：seminar-shooting.md → /blog/seminar-shooting/）。
// 名前が _ で始まるファイル（_template.md）は記事として扱わない。
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(), // 文節の切れ目を指定したいときは | を入れる（表示されない）
    description: z.string(), // 一覧と検索結果に出る説明。80〜120字
    date: z.coerce.date(), // 公開日
    updated: z.coerce.date().optional(), // 内容を直した日
    draft: z.boolean().default(false), // true のあいだは公開されない
  }),
});

export const collections = { blog };
