import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-200 selection:bg-zinc-800 px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))] md:py-12">
      <div className="max-w-2xl mx-auto">
        <header className="flex justify-between items-center pb-8 border-b border-zinc-900">
          <Link
            href="/"
            className="text-xs font-mono tracking-widest text-zinc-400 hover:text-zinc-100 transition flex items-center gap-2"
          >
            <ArrowLeft size={14} /> SHELF
          </Link>
          <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-600 uppercase">
            COLOPHON / PRIVACY
          </span>
        </header>

        <article className="py-12 space-y-12">
          <div className="space-y-4">
            <h1
              style={{ fontFamily: 'var(--font-montserrat), sans-serif' }}
              className="text-2xl sm:text-3xl font-bold tracking-wide text-zinc-100"
            >
              プライバシーとデータの扱い
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed font-normal">
              MYNE はアカウント登録や個人情報の入力を必要としないデジタル ZINE アーカイブです。
              作品を預かり、静かに手渡すために最小限のデータのみを扱います。
            </p>
          </div>

          <div className="divide-y divide-zinc-900 border-y border-zinc-900 text-sm">
            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
              <div className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase pt-0.5">
                01 / 寄稿データ
              </div>
              <div className="sm:col-span-2 text-zinc-300 leading-relaxed font-normal space-y-2">
                <p>
                  寄稿された画像・動画・音声・3Dデータ、および作品名・名義・キャプションは、ZINE の編纂とアーカイブ公開のために保存されます。
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
              <div className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase pt-0.5">
                02 / 端末識別子
              </div>
              <div className="sm:col-span-2 text-zinc-300 leading-relaxed font-normal space-y-2">
                <p>
                  ログインなしで自分の寄稿履歴（ARCHIVE）を管理し、重複通報を防ぐため、端末内にランダムな識別子（client_id）を生成・保持します。氏名や連絡先と結びつくことはありません。
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
              <div className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase pt-0.5">
                03 / 通知権限
              </div>
              <div className="sm:col-span-2 text-zinc-300 leading-relaxed font-normal space-y-2">
                <p>
                  iOS アプリの通知機能は、寄稿から7日後に反響（STARRED）を静かに振り返るための端末内ローカル通知にのみ使用します。通知内容が外部へ送信されることはありません。
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
              <div className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase pt-0.5">
                04 / 削除と公開制御
              </div>
              <div className="sm:col-span-2 text-zinc-300 leading-relaxed font-normal space-y-2">
                <p>
                  寄稿した作品は「ARCHIVE」画面からいつでも非公開化・完全削除できます。また、不適切な投稿は通報機能により自動的にアーカイブから除外されます。
                </p>
              </div>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
              <div className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase pt-0.5">
                05 / 保管基盤
              </div>
              <div className="sm:col-span-2 text-zinc-300 leading-relaxed font-normal space-y-2">
                <p>
                  データの保存および配信には Supabase と Vercel を利用しています。法令に基づく要請を除き、第三者へデータを提供・販売することはありません。
                </p>
              </div>
            </div>
          </div>

          <footer className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-zinc-500">
            <div className="space-y-1">
              <p className="text-zinc-400">MYNE ARCHIVE / UPDATED 2026.12.12</p>
              <p>
                CONTACT:{' '}
                <a
                  href="mailto:support@myne.world"
                  className="text-zinc-300 underline underline-offset-4 hover:text-white transition"
                >
                  support@myne.world
                </a>
              </p>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}