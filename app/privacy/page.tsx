'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { triggerPageFlipHaptic } from '../../src/lib/native';

type PrivacyLang = 'en' | 'ja';

const privacyCopy = {
  en: {
    back: 'SHELF',
    title: 'Privacy & Data Handling',
    intro:
      'MYNE is a digital ZINE archive that does not require account registration or personal information. We handle only the minimum data necessary to store your fragments and pass them along quietly.',
    sections: [
      {
        num: '01 / SUBMITTED DATA',
        body: 'Submitted images, videos, audio, 3D data, titles, display names, and captions are stored solely for compiling weekly ZINE editions and displaying the public archive.',
      },
      {
        num: '02 / DEVICE IDENTIFIER',
        body: 'To manage your submission history (ARCHIVE) without login and prevent duplicate reports, a random identifier (client_id) is generated and stored locally on your device. It is not linked to your name or contact information.',
      },
      {
        num: '03 / NOTIFICATIONS',
        body: 'The iOS app notification feature is used exclusively for local on-device notifications to quietly remind you of reactions (STARRED) 7 days after submission. Notification contents are never sent externally.',
      },
      {
        num: '04 / DELETION & CONTROL',
        body: 'You can unpublish or permanently delete your submitted fragments at any time from the "ARCHIVE" screen. Inappropriate submissions are automatically excluded from the archive via our reporting system.',
      },
      {
        num: '05 / INFRASTRUCTURE',
        body: 'We use Supabase and Vercel for data storage and delivery. Except when required by law, we do not provide or sell your data to third parties.',
      },
    ],
  },
  ja: {
    back: '本棚',
    title: 'プライバシーとデータの扱い',
    intro:
      'MYNE はアカウント登録や個人情報の入力を必要としないデジタル ZINE アーカイブです。<br>作品を預かり、静かに手渡すために最小限のデータのみを扱います。',
    sections: [
      {
        num: '01 / 寄稿データ',
        body: '寄稿された画像・動画・音声・3Dデータ、および作品名・名義・キャプションは、ZINE の編纂とアーカイブ公開のために保存されます。',
      },
      {
        num: '02 / 端末識別子',
        body: 'ログインなしで自分の寄稿履歴 (ARCHIVE) を管理し、重複通報を防ぐため、端末内にランダムな識別子 (client_id) を生成・保持します。氏名や連絡先と結びつくことはありません。',
      },
      {
        num: '03 / 通知権限',
        body: 'iOS アプリの通知機能は、寄稿から7日後に反響 (STARRED) を静かに振り返るための端末内ローカル通知にのみ使用します。通知内容が外部へ送信されることはありません。',
      },
      {
        num: '04 / 削除と公開制御',
        body: '寄稿した作品は「ARCHIVE」画面からいつでも非公開化・完全削除できます。また、不適切な投稿は通報機能により自動的にアーカイブから除外されます。',
      },
      {
        num: '05 / 保管基盤',
        body: 'データの保存および配信には Supabase と Vercel を利用しています。法令に基づく要請を除き、第三者へデータを提供・販売することはありません。',
      },
    ],
  },
} as const;

export default function PrivacyPage() {
  // 基本は英語表記（審査・外部リンク対策）
  const [lang, setLang] = useState<PrivacyLang>('en');
  const t = privacyCopy[lang];

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <div className="max-w-2xl mx-auto space-y-12">
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/"
            onClick={() => triggerPageFlipHaptic()}
            className="text-xs font-mono tracking-widest text-zinc-400 hover:text-[#FACC15] transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> {t.back}
          </Link>

          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              setLang((prev) => (prev === 'en' ? 'ja' : 'en'));
            }}
            className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2.5 py-1.5 rounded-md cursor-pointer transition-colors"
          >
            {lang === 'en' ? 'JA' : 'EN'}
          </button>
        </header>

        <section className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
            {t.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            {t.intro}
          </p>
        </section>

        <section className="divide-y divide-zinc-900 border-t border-zinc-900">
          {t.sections.map((item) => (
            <div
              key={item.num}
              className="py-7 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3 sm:gap-6"
            >
              <div className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase pt-1">
                {item.num}
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}