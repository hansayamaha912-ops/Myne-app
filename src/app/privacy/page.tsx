import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | MYNE',
  description: 'MYNE プライバシーポリシー・お問い合わせ窓口',
};

// ▼ ここをご自身の Gmail アドレスに書き換えてください（後からいつでも変更可能です）
const CONTACT_EMAIL = 'hansayamaha912@gmail.com';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col justify-between px-6 md:px-12 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] md:py-12 relative selection:bg-zinc-800">
      <div className="max-w-2xl w-full mx-auto flex-1">
        <header className="flex items-center justify-between pb-6 border-b border-zinc-900/90">
          <Link
            href="/"
            className="text-xs font-mono tracking-widest text-zinc-400 hover:text-white transition flex items-center gap-1.5 py-2 px-3 rounded hover:bg-zinc-900"
          >
            <ArrowLeft size={14} /> SHELF
          </Link>
          <span className="text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
            PRIVACY POLICY
          </span>
        </header>

        <article className="mt-10 space-y-8 font-sans text-sm leading-relaxed text-zinc-300">
          <div className="space-y-2">
            <h1 className="text-2xl font-light tracking-wide text-zinc-100">
              プライバシーポリシー
            </h1>
            <p className="text-xs font-mono text-zinc-500">
              制定日：2026年12月11日 / MYNE 運営
            </p>
          </div>

          <p className="text-xs sm:text-sm text-zinc-400">
            MYNE（以下「当サービス」）は、利用者のプライバシーを尊重し、個人情報の保護に努めます。本ポリシーは、当サービスの Web サイト（myne.world）および iOS アプリケーションにおける情報の取り扱いを定めるものです。
          </p>

          <section className="space-y-2.5">
            <h2 className="text-xs font-mono tracking-widest text-zinc-200 uppercase border-l-2 border-zinc-700 pl-3">
              1. 取得する情報と利用目的
            </h2>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-zinc-400 pl-1">
              <li>
                <strong className="text-zinc-200 font-medium">端末識別用ランダムID：</strong>
                アカウント登録不要で「保管庫（MY WORKS / STARRED）」機能および不正通報の重複防止を提供するため、ブラウザまたはアプリ内にランダムな識別子（client_id）を生成・保存します。この識別子単体から個人の氏名・住所・連絡先が特定されることはありません。
              </li>
              <li>
                <strong className="text-zinc-200 font-medium">寄稿データ：</strong>
                利用者が任意で投稿した作品ファイル（画像・動画・音声・3Dデータ）、作品名、名義、拠点メモ、キャプションを ZINE の公開およびアーカイブ表示のために保存します。
              </li>
              <li>
                <strong className="text-zinc-200 font-medium">ローカル通知権限（iOSアプリ）：</strong>
                寄稿から7日後の振り返り通知を端末内スケジュールで届ける目的にのみ使用します。通知データは外部サーバーへ送信されません。
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-xs font-mono tracking-widest text-zinc-200 uppercase border-l-2 border-zinc-700 pl-3">
              2. データの保管および外部サービスの利用
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              当サービスは、データの保存および配信基盤として Supabase および Vercel を利用しています。法令に基づく場合を除き、利用者の同意なく第三者へ情報を販売・提供することはありません。
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-xs font-mono tracking-widest text-zinc-200 uppercase border-l-2 border-zinc-700 pl-3">
              3. データの確認・非表示・削除について
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              利用者は、アプリまたは Web 内の「ARCHIVE（保管庫）」画面から、自身が寄稿した作品の編集、非公開化、および完全削除をいつでも行うことができます。また、不適切なコンテンツに対する通報機能を備えており、一定数の通報があった作品は自動的に非表示となります。
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-xs font-mono tracking-widest text-zinc-200 uppercase border-l-2 border-zinc-700 pl-3">
              4. お問い合わせ窓口（サポート）
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              本ポリシーに関するご質問、データの削除依頼、その他サポートに関するお問い合わせは、以下の窓口までご連絡ください。
            </p>
            <div className="p-4 rounded-xl bg-[#0d0d11] border border-zinc-800/90 font-mono text-xs space-y-1">
              <div className="text-zinc-500">OPERATOR / 運営</div>
              <div className="text-zinc-200">MYNE 運営</div>
              <div className="pt-2 text-zinc-500">CONTACT / メールアドレス</div>
              <div>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-zinc-100 underline underline-offset-4 hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          </section>
        </article>
      </div>

      <footer className="max-w-2xl w-full mx-auto pt-8 mt-12 border-t border-zinc-900/90 text-center text-[10px] font-mono text-zinc-600">
        MYNE © 2026 · Serotonin Archive
      </footer>
    </main>
  );
}