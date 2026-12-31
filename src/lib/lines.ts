// 本文を、文と読点の切れ目で折り返すための加工。
// 一文ごとに行を改め、長い文は読点の後ろで折り返す。それでも入らないときだけ、文節の切れ目で折り返す。
// ブラウザ任せにすると「うかが／いながら」のように語の途中で切れ、Safari では文節での折り返しも効かないため、build のときに切れ目を決める。
import { phrases } from './phrase';

// 前の語と離すと読みにくい言葉（撮る／前に、決めて／おく など）
const TAIL = /^(前|後|こと|ところ|もの|とき|ため|よう|場合|方|段階|際|ほど|うえ|まま|いた|いる|いま|おき|おく|おり|あり|ある|くだ|行く|ない|なり|なる|でき|構い|して|どうか|有無|高く|量など|替える|言葉から)/;
// 次の語と離すと読みにくい短い言葉と、分割が語の途中に入りやすい言葉
const HEAD = /(^(この|その|どの|あの|こう|そう|何を|何が|誰に|どこで|どこまで|なぜ|必ず|より|ほぼ|かなり|まず|次の|三つの|見る)|うかが)$/;

// 文節に分ける。かっこ書きは、短ければ途中で折り返さず、閉じたあとの助詞とも離さない
function units(text: string): string[] {
  const out: string[] = [];
  let hold = '';
  let stick = false; // 前の語につなげる
  for (const part of text.split(/(（[^）]{1,16}）)/).filter(Boolean)) {
    const paren = part.startsWith('（') && part.endsWith('）');
    (paren ? [part] : phrases(part)).forEach((p, i) => {
      const prev = out[out.length - 1];
      const glue = (stick && i === 0) || (paren && (part.length <= 6 || (prev?.length ?? 0) <= 4)) || (!paren && TAIL.test(p) && (prev?.length ?? 0) + p.length <= 14);
      if (!hold && prev && glue && !/[、。]$/.test(prev)) out[out.length - 1] = prev + p;
      else if (!paren && HEAD.test(p)) hold += p;
      else {
        out.push(hold + p);
        hold = '';
      }
    });
    stick = paren;
  }
  if (hold) out.push(hold);
  return out;
}

// text を、文 → 読点の区切り → 文節 の順に分け、それぞれの終わりの位置を返す
function cuts(text: string) {
  const sentence = new Set<number>();
  const clause = new Set<number>();
  const phrase = new Set<number>();
  let at = 0;
  for (const s of text.split(/(?<=。)(?![^（]*）)/)) {
    let start = at;
    const parts = s.split(/(?<=、)(?![^（]*）)/); // かっこの中の読点では区切らない
    parts.forEach((c, i) => {
      let n = at;
      for (const u of units(c)) phrase.add((n += u.length));
      at += c.length;
      // 「ただ、」「大阪、愛知、」のような短い区切りは、前後とつなげる
      const short = c.length <= 4 || (parts[i + 1]?.length ?? 9) <= 4;
      if (at - start > 6 && !short) {
        clause.add(at);
        start = at;
      }
    });
    // 「。」の後ろに &NoBreak; がある文は、広い画面では次の文と同じ行に続け、狭い画面でだけ改行する
    (text[at] === '\u2060' ? clause : sentence).add(at);
  }
  return { sentence, clause, phrase };
}

function wrap(inner: string): string {
  const tokens = inner.trim().split(/(<[^>]+>|&[^;\s]+;)/).filter(Boolean);
  const plain = tokens.map((t) => (t.startsWith('<') ? '' : /^&[^;]+;$/.test(t) ? '・' : t)).join('');
  const { sentence, clause, phrase } = cuts(plain);
  const open = '<span class="ln-s"><span class="ln-c">';
  let html = open;
  let at = 0;
  let depth = 0; // リンクなどの中では、区切りを入れない
  const mark = () => {
    if (at >= plain.length) return;
    if (!depth && sentence.has(at)) html += `</span></span>${open}`;
    else if (!depth && clause.has(at)) html += '</span><span class="ln-c">';
    else if (phrase.has(at)) html += '<wbr>';
  };
  for (const t of tokens) {
    if (t.startsWith('</')) {
      depth--;
      html += t;
    } else if (t.startsWith('<')) {
      if (!t.endsWith('/>') && !/^<(br|img|wbr)/.test(t)) depth++;
      html += t;
    } else if (/^&[^;]+;$/.test(t)) {
      html += t;
      at++;
      mark();
    } else {
      for (const ch of t) {
        // かっこの前後は、切れ目にした所以外では折り返さない（指定しないと、ブラウザがそこで折り返す）
        if (at > 0 && !phrase.has(at) && (ch === '（' || (plain[at - 1] === '）' && !/[、。）]/.test(ch)))) html += '\u2060';
        // DJI Mic 3 などの途中では折り返さない。文節の切れ目にある空白は、折り返したときに行頭に残らないよう普通の空白にする
        html += ch === ' ' && !phrase.has(at) && !phrase.has(at + 1) ? '\u00a0' : ch;
        at += ch.length;
        mark();
      }
    }
  }
  // 「キャノン（XLR）、…」のように並べた言葉に続く長い区切りは、広い画面では前に続けて流す
  return `${html}</span></span>`.replace(/(?<=[ァ-ヶー一-龠）]、<\/span>)<span class="ln-c">((?:(?!<\/?span).)*)/gs, (all, t) => (t.replace(/<[^>]+>/g, '').length > 30 ? `<span class="ln-c long">${t}` : all));
}

export const lines = (html: string) =>
  html.replace(/<(p|li|figcaption)((?:\s[^>]*)?)>([\s\S]*?)<\/\1>/g, (all, tag, attr, inner) => (/<(img|picture|p|ul|ol|time)\b/.test(inner) || (tag === 'p' && !inner.includes('。')) ? all : `<${tag}${attr}>${wrap(inner)}</${tag}>`));

// 文字だけの文（作例の説明、一覧の説明など）に使う
export const line = (text: string) => wrap(text.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
