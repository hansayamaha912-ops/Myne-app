import { SupabaseClient } from '@supabase/supabase-js';

export const MAX_POSTS_PER_ZINE = 50;

/**
 * 日本時間（JST）基準で現在のISO週番号と年を算出する（毎週月曜 0:00 JST 切り替え）
 */
export function getCurrentJstWeekInfo() {
  const jstOffsetMs = 9 * 60 * 60 * 1000;
  const jstNow = new Date(Date.now() + jstOffsetMs);

  const target = new Date(
    Date.UTC(jstNow.getUTCFullYear(), jstNow.getUTCMonth(), jstNow.getUTCDate())
  );
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);

  const issueYear = target.getUTCFullYear();
  const yearStart = new Date(Date.UTC(issueYear, 0, 1));
  const issueWeek = Math.ceil(
    ((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );

  return { issueYear, issueWeek };
}

/**
 * 今週のZINEを確認し、未作成ならVOL.01を創刊。
 * すでに50作品に達している場合は自動で次の分冊（VOL.02〜）を創刊して返す。
 */
export async function ensureCurrentWeeklyZine(supabase: SupabaseClient) {
  const { issueYear, issueWeek } = getCurrentJstWeekInfo();
  const weekStr = issueWeek.toString().padStart(2, '0');

  // 1. 今週発行されている全ボリュームを番号順に取得
  const { data: issues } = await supabase
    .from('zines')
    .select('*')
    .eq('issue_year', issueYear)
    .eq('issue_week', issueWeek)
    .order('volume', { ascending: true });

  // 2. まだ1冊もなければ VOL.01 を創刊
  if (!issues || issues.length === 0) {
    return await createVolumeIssue(supabase, issueYear, issueWeek, weekStr, 1);
  }

  // 3. 最新ボリュームの収録作品数をカウント
  const latestIssue = issues[issues.length - 1];
  const { count } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('zine_id', latestIssue.id)
    .eq('is_hidden', false);

  const currentCount = count || 0;

  // 4. 上限（50作品）未満なら、そのまま現在のボリュームを受け付け対象として返す
  if (currentCount < MAX_POSTS_PER_ZINE) {
    return { ...latestIssue, currentCount };
  }

  // 5. 50作品に達していたら次のボリュームを自動創刊
  const nextVolume = (latestIssue.volume || 1) + 1;
  return await createVolumeIssue(supabase, issueYear, issueWeek, weekStr, nextVolume);
}

async function createVolumeIssue(
  supabase: SupabaseClient,
  issueYear: number,
  issueWeek: number,
  weekStr: string,
  volume: number
) {
  const volStr = volume.toString().padStart(2, '0');
  const title = `${issueYear} WEEK ${weekStr} / VOL.${volStr}`;

  await supabase.from('zines').upsert(
    [
      {
        title,
        region: 'GLOBAL',
        issue_year: issueYear,
        issue_week: issueWeek,
        volume,
      },
    ],
    {
      onConflict: 'issue_year,issue_week,volume',
      ignoreDuplicates: true,
    }
  );

  const { data: created } = await supabase
    .from('zines')
    .select('*')
    .eq('issue_year', issueYear)
    .eq('issue_week', issueWeek)
    .eq('volume', volume)
    .single();

  return { ...created, currentCount: 0 };
}