import { SupabaseClient } from '@supabase/supabase-js';

/**
 * 日本時間（JST）基準で現在のISO週番号と年を算出する（毎週月曜 0:00 JST 切り替え）
 */
export function getCurrentJstWeekInfo() {
  const jstOffsetMs = 9 * 60 * 60 * 1000;
  const jstNow = new Date(Date.now() + jstOffsetMs);

  const target = new Date(
    Date.UTC(jstNow.getUTCFullYear(), jstNow.getUTCMonth(), jstNow.getUTCDate())
  );
  // 月曜=1 〜 日曜=7
  const dayNum = target.getUTCDay() || 7;
  // ISO-8601基準：その週の木曜日が属する年を「発行年」とする
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);

  const issueYear = target.getUTCFullYear();
  const yearStart = new Date(Date.UTC(issueYear, 0, 1));
  const issueWeek = Math.ceil(
    ((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );

  return { issueYear, issueWeek };
}

/**
 * 今週のZINEが存在するか確認し、未作成であれば自動創刊してレコードを返す
 */
export async function ensureCurrentWeeklyZine(
  supabase: SupabaseClient,
  region: string = 'TOKYO'
) {
  const { issueYear, issueWeek } = getCurrentJstWeekInfo();

  // 1. すでに今週の号が存在するか確認（大文字・小文字を区別せず検索）
  const { data: existing } = await supabase
    .from('zines')
    .select('*')
    .ilike('region', region)
    .eq('issue_year', issueYear)
    .eq('issue_week', issueWeek)
    .maybeSingle();

  if (existing) {
    return existing;
  }

  // 2. 存在しない場合は自動創刊（同時アクセス時は ignoreDuplicates で安全にスキップ）
  const weekStr = issueWeek.toString().padStart(2, '0');
  const title = `${region} / ${issueYear} WEEK ${weekStr}`;

  await supabase.from('zines').upsert(
    [
      {
        title,
        region,
        issue_year: issueYear,
        issue_week: issueWeek,
      },
    ],
    {
      onConflict: 'region,issue_year,issue_week',
      ignoreDuplicates: true,
    }
  );

  // 3. 確定した今週号を取得して返す
  const { data: created } = await supabase
    .from('zines')
    .select('*')
    .eq('region', region)
    .eq('issue_year', issueYear)
    .eq('issue_week', issueWeek)
    .single();

  return created;
}