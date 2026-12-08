// 見出しを、文節の切れ目でだけ折り返すための分割。
// ブラウザ任せにすると、Safari（iPhone）では語の途中で折り返される。
// build 時に切れ目を決めて <wbr> を入れ、CSS 側（.display）で「切れ目以外では折り返さない」と指定する。
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();

export function phrases(text: string): string[] {
  // 「|」で切れ目を手で指定した文は、そのまま使う
  if (text.includes('|')) return text.split('|').filter(Boolean);
  return parser
    .parse(text)
    // 中黒・ハイフンの後ろ、2桁以上の数字の前でも折り返せるようにする
    .flatMap((p) => p.split(/(?<=[・\-－／])|(?<=[^\d\s])(?=\d{2,})/))
    .filter(Boolean);
}
