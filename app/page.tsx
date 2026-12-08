'use client';

import { useEffect, useState } from 'react';
import { createClient } from '../src/lib/supabase';
import Link from 'next/link';
import { Plus, Loader2 } from 'lucide-react';

export default function Home() {
  const supabase = createClient();
  const [zines, setZines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchZines = async () => {
      try {
        const { data, error } = await supabase
          .from('zines')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setZines(data || []);
      } catch (err: any) {
        setErrorMsg(err.message || 'データ取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchZines();
  }, []);

  if (errorMsg) {
    return (
      <main className="min-h-screen bg-black text-white p-8 flex flex-col items-center justify-center">
        <h1 className="text-red-500 font-mono text-xl mb-2">Supabase Connection Error</h1>
        <p className="text-zinc-400 font-mono text-sm">{errorMsg}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-8 flex flex-col items-center justify-center">
      <div className="max-w-md w-full border border-zinc-800 rounded-xl p-6 bg-zinc-900/50 backdrop-blur">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-800">
          <span className="text-xs uppercase tracking-widest text-zinc-400 font-mono">Status</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Connected
          </span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-medium">ZINE Database Check</h1>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 bg-zinc-100 text-zinc-900 rounded-md font-medium hover:bg-white transition"
          >
            <Plus size={14} /> 作品を寄稿
          </Link>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-6 text-zinc-500">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : zines.length > 0 ? (
            zines.map((zine) => (
              <div
                key={zine.id}
                className="p-4 rounded-lg bg-zinc-800/40 border border-zinc-800 flex flex-col gap-1"
              >
                <div className="font-semibold text-white">{zine.title}</div>
                <div className="text-xs text-zinc-400 flex gap-3">
                  <span>Region: {zine.region}</span>
                  <span>Week: {zine.issue_week}</span>
                  <span>Year: {zine.issue_year}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-zinc-500">ZINEが見つかりません</div>
          )}
        </div>
      </div>
    </main>
  );
}