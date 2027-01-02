import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { ensureCurrentWeeklyZine, MAX_POSTS_PER_ZINE } from '../../../../src/lib/zine-auto';

// サーバー側でRLSをバイパスして確実に補充するための Service Role Client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// 曜日ごとの補充上限（0=日, 1=月, 3=水, 5=金）
const REFILL_QUOTA_BY_DAY: Record<number, number> = {
  1: 10, // 月曜
  3: 20, // 水曜
  5: 20, // 金曜
};

export async function GET(req: Request) {
  // Vercel Cron 以外からの不正実行を防ぐ
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // JST の曜日を取得
  const jstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const day = jstNow.getUTCDay();
  const dailyQuota = REFILL_QUOTA_BY_DAY[day] || 0;

  if (dailyQuota === 0) {
    return NextResponse.json({ skipped: true, reason: 'Not a refill day' });
  }

  // 1. 今週号を取得（なければ自動作成）
  const activeZine = await ensureCurrentWeeklyZine(supabaseAdmin);
  if (!activeZine) {
    return NextResponse.json({ error: 'Failed to resolve active zine' }, { status: 500 });
  }

  // 2. 今週号の残り枠を確認（最大50件を超えない）
  const { count: currentCount } = await supabaseAdmin
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('zine_id', activeZine.id)
    .eq('is_hidden', false);

  const remainingSlots = Math.max(0, MAX_POSTS_PER_ZINE - (currentCount || 0));
  const targetCount = Math.min(dailyQuota, remainingSlots);

  if (targetCount === 0) {
    return NextResponse.json({ skipped: true, reason: 'Issue already full' });
  }

  // 3. stock_items から未公開のストックを古い順に取得
  const { data: stocks, error: stockErr } = await supabaseAdmin
    .from('stock_items')
    .select('*')
    .eq('status', 'queued')
    .order('created_at', { ascending: true })
    .limit(targetCount);

  if (stockErr || !stocks || stocks.length === 0) {
    return NextResponse.json({ skipped: true, reason: 'No queued stock items' });
  }

  // 4. 投稿時間をランダムに散らす（過去0〜180分の範囲で自然な時刻にする）
  const nowMs = Date.now();
  const inserts = stocks.map((s, idx) => {
    const randomOffsetMs = Math.floor(Math.random() * 180 * 60 * 1000);
    return {
      zine_id: activeZine.id,
      title: s.title,
      author_name: s.author_name || 'ANONYMOUS',
      location: s.location ? s.location.toUpperCase() : null,
      caption: s.caption || null,
      media_type: s.media_type,
      media_url: s.media_url,
      cover_url: s.cover_url,
      client_id: 'system_curator', // 運営補充用の識別子
      is_hidden: false,
      created_at: new Date(nowMs - randomOffsetMs + idx * 1000).toISOString(),
    };
  });

  const { error: insertErr } = await supabaseAdmin.from('posts').insert(inserts);
  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  // 5. 補充済みとしてステータス更新
  const stockIds = stocks.map((s) => s.id);
  await supabaseAdmin
    .from('stock_items')
    .update({
      status: 'published',
      published_at: new Date().toISOString(),
      published_zine_id: activeZine.id,
    })
    .in('id', stockIds);

  return NextResponse.json({
    ok: true,
    zine: activeZine.title,
    inserted: inserts.length,
  });
}