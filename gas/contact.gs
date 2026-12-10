/**
 * rk-video.com お問い合わせフォームの受け口（Google Apps Script）
 *
 * フォームから届いた内容を、このスクリプトを紐づけたスプレッドシートに1行ずつ記録し、
 * スクリプトの持ち主の Gmail に通知を送る。返信は、通知メールに「返信」するだけで相手に届く。
 * 設定手順は gas/README.md
 */

const SHEET_NAME = 'お問い合わせ';
const HEADERS = ['受信日時', 'お名前', '貴社名・屋号', 'メールアドレス', 'ご用件', 'お問い合わせ内容', '送信元ページ', '判定'];
const LIMITS = { name: 100, company: 200, email: 200, subject: 200, message: 5000, page: 300 };
// ページを開いてからこの時間（ミリ秒）より早い送信は、人の入力ではないとみなす
const MIN_ELAPSED_MS = 3000;
// 全体で1時間に受け付ける件数の上限。超えた分は断り、メールでの連絡を案内する
const MAX_PER_HOUR = 20;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // 人には見えない欄に入力があれば、迷惑送信とみなす。相手には成功に見せて記録しない
    if (data.website) return json_({ ok: true });

    // ページを開いてすぐの送信も、同じく黙って捨てる
    const elapsed = Number(data.elapsed);
    const hasElapsed = data.elapsed !== undefined && data.elapsed !== '' && Number.isFinite(elapsed);
    if (hasElapsed && elapsed < MIN_ELAPSED_MS) return json_({ ok: true });

    const v = {};
    for (const key of Object.keys(LIMITS)) v[key] = String(data[key] || '').trim().slice(0, LIMITS[key]);
    if (!v.name || !v.email || !v.subject || !v.message) return json_({ ok: false, error: 'missing' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return json_({ ok: false, error: 'email' });

    // 同じメールアドレスから1分以内に続けて送られたものは受け付けない
    const cache = CacheService.getScriptCache();
    const key = 'sent:' + v.email.toLowerCase();
    if (cache.get(key)) return json_({ ok: false, error: 'too_many' });
    cache.put(key, '1', 60);

    // 全体の件数の上限（1時間ごとに数え直す）
    const hourKey = 'count:' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMddHH');
    const count = Number(cache.get(hourKey) || 0);
    if (count >= MAX_PER_HOUR) return json_({ ok: false, error: 'busy' });
    cache.put(hourKey, String(count + 1), 3600);

    // 怪しい送信は捨てずに印を付ける（判定の欄と、通知メールの件名の【要確認】）
    const flags = judge_(v, hasElapsed);
    const mark = flags.length ? '【要確認】' : '';

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    } else if (!sheet.getRange(1, HEADERS.length).getValue()) {
      sheet.getRange(1, HEADERS.length).setValue(HEADERS[HEADERS.length - 1]);
    }
    // 先頭が = + - @ の文字は、数式として解釈されないように ' を付ける
    const safe = (s) => (/^[=+\-@]/.test(s) ? "'" + s : s);
    sheet.appendRow([new Date(), safe(v.name), safe(v.company), safe(v.email), safe(v.subject), safe(v.message), v.page, flags.join('、')]);

    const owner = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: owner,
      replyTo: v.email,
      subject: mark + '【rk-video.com】お問い合わせ：' + v.subject,
      body: [
        'お名前：' + v.name,
        '貴社名・屋号：' + (v.company || '（なし）'),
        'メールアドレス：' + v.email,
        'ご用件：' + v.subject,
        '',
        v.message,
        '',
        '---',
        '送信元ページ：' + v.page,
        flags.length ? '判定：' + flags.join('、') : '',
        '記録先：' + ss.getUrl(),
      ].join('\n'),
    });

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

// 迷惑送信らしさの判定。当てはまった理由を返す（空なら問題なし）
function judge_(v, hasElapsed) {
  const flags = [];
  if (!hasElapsed) flags.push('フォームを経由していない');
  if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(v.name + v.subject + v.message)) flags.push('日本語なし');
  if ((v.message.match(/https?:\/\//g) || []).length >= 2) flags.push('URLが2つ以上');
  return flags;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
