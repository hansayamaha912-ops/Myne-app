'use client';

import Link from 'next/link';
import { triggerPageFlipHaptic } from '../../src/lib/native';
import {
  ArrowUpRight,
  Plus,
  BookOpen,
  Star,
  Play,
  Box,
  Sparkles,
  KeyRound,
} from 'lucide-react';

const SECRETS = [
  {
    num: '1',
    title: '未完成のまま、棚に置いてください',
    body: 'タイムラインはいつも「完成品」を求めてきますが、本当に面白い思考はたいてい途中の断片に宿ります。ボツになった構図も、30秒のスケッチ音も、一行のメモも、白いマットの額縁に入れれば独立した1ページになります。',
  },
  {
    num: '2',
    title: '投稿した直後の静けさを楽しんでください',
    body: 'MYNE には公開いいね数も、リアルタイムの通知もありません。誰かがあなたの断片に STAR を付けても、その記録は7日後に一度だけ静かに届きます。数字を待つ時間を手放し、次の制作に戻ってください。',
  },
  {
    num: '3',
    title: '「文脈は、隣り合うページから生まれる」',
    body: '写真、3Dモデル、音源、そして言葉。異なる表現の断片が同じ1冊の号（最大50枠）に綴じられることで、自分ひとりでは作れなかった思いがけない組み合わせと文脈が立ち上がります。',
  },
  {
    num: '4',
    title: '忘れないでください',
    body: '目的はフォロワーを増やすことではない。目的は、今の自分が作った断片を、流れて消えない本棚に残すことだ。',
  },
];

const MECHANICS = [
  {
    step: '01',
    label: 'FRAGMENT',
    title: '断片を置く',
    desc: '写真、映像、音源、3Dモデル（.glb）、そしてテキスト。アカウント登録なしで、手元の断片をそのまま今週の号に預けられます。',
  },
  {
    step: '02',
    label: 'EDITION',
    title: '50ページで1冊になる',
    desc: '毎週1冊だけ発行されるデジタルZINE。白マットの額縁に1点ずつ収められ、タイムラインではなく本のようにページをめくって鑑賞します。',
  },
  {
    step: '03',
    label: '7-DAY DIGEST',
    title: '7日後に反響が返る',
    desc: '他人のいいね数は一切見えません。あなたが受け取った STARRED の記録だけが、寄稿から7日後に静かなダイジェストとして届きます。',
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-[#FACC15] selection:text-zinc-950 px-6 md:px-12 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(4rem+env(safe-area-inset-bottom))]">
      {/* トップナビゲーション */}
      <header className="max-w-5xl mx-auto flex items-center justify-between pb-6 border-b border-zinc-900">
        <Link
          href="/"
          onClick={() => triggerPageFlipHaptic()}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-6 h-6 rounded bg-[#FACC15] text-zinc-950 font-mono font-bold text-xs flex items-center justify-center">
            M
          </span>
          <span
            style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
            className="text-sm font-bold tracking-wider text-zinc-100 group-hover:text-[#FACC15] transition-colors"
          >
            MYNE
          </span>
        </Link>

        <div className="flex items-center gap-2.5 font-mono text-xs">
          <Link
            href="/"
            onClick={() => triggerPageFlipHaptic()}
            className="px-3.5 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] transition-colors"
          >
            OPEN SHELF
          </Link>
          <Link
            href="/submit"
            onClick={() => triggerPageFlipHaptic()}
            className="px-3.5 py-2 rounded-lg bg-zinc-100 text-zinc-950 font-bold hover:bg-[#FACC15] transition-colors flex items-center gap-1"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>SUBMIT</span>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* ヒーロー定義セクション */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-10">
          <div className="space-y-6 max-w-2xl">
            <p className="text-xs font-mono tracking-[0.22em] text-[#FACC15] uppercase">
              MYNE IS
            </p>

            <ol className="space-y-4 text-base sm:text-lg text-zinc-200 leading-relaxed font-normal">
              <li className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-zinc-500 shrink-0">a.</span>
                <span>
                  公開いいね数やリアルタイム通知を手放し、クリエイターの断片を静かに保存するためのデジタルZINEアーカイブ
                </span>
              </li>
              <li className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-zinc-500 shrink-0">b.</span>
                <span>
                  流れて消えるタイムラインの残骸から、週に1冊の「めくれる本棚」を組み立てるためのツールキット
                </span>
              </li>
             <li className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-zinc-500 shrink-0">c.</span>
                <span>
                  写真・3D・音・言葉がジャンルを超えて隣り合う、創造の断片のコレクション
                </span>
              </li>
            </ol>

            <p className="text-sm text-zinc-400 leading-[1.9] pt-2">
              MYNE は、写真家、3Dアーティスト、トラックメイカー、デザイナー、そして既存のSNSの数字競争に疲れたすべての作り手が、未完成の断片を持ち寄り、1冊の号として綴じるための場所です。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs">
            <Link
              href="/"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg bg-[#FACC15] text-zinc-950 font-bold tracking-widest uppercase hover:brightness-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <BookOpen size={15} />
              <span>BROWSE THE BOOKSHELF</span>
            </Link>
            <Link
              href="/submit"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 tracking-widest uppercase hover:border-[#FACC15] hover:text-[#FACC15] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>SUBMIT A FRAGMENT</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* ビジュアル・ショーケース（実際の誌面イメージ・UIモックギャラリー） */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-mono tracking-[0.22em] text-[#FACC15] uppercase">
                INSIDE THE ISSUE
              </p>
              <h2
                style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
                className="text-lg sm:text-xl font-bold tracking-wide text-zinc-100 uppercase"
              >
                VISUAL SPECIMENS
              </h2>
            </div>
            <p className="text-xs font-mono text-zinc-500">
              WHITE MAT FRAMING · 50 FRAGMENTS PER VOLUME
            </p>
          </div>

          {/* 4つのメディア・体験カード（実際の白マット誌面を再現） */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. VISUAL / PHOTOGRAPHY */}
            <div className="rounded-xl border border-zinc-800/90 bg-[#0d0d10] p-4 flex flex-col justify-between space-y-4 shadow-2xl">
              <div className="aspect-[3/4] rounded-lg bg-[#ffffff] p-3 flex items-center justify-center relative overflow-hidden">
                <div className="w-full h-full rounded-[2px] bg-gradient-to-br from-zinc-900 via-zinc-700 to-zinc-950 flex flex-col justify-between p-4 text-left relative overflow-hidden">
                  <div className="w-20 h-20 rounded-full bg-[#FACC15]/85 blur-xl absolute -top-4 -right-4" />
                  <span className="text-[9px] font-mono text-zinc-400 tracking-widest">
                    35MM / RAW
                  </span>
                  <div className="space-y-1">
                    <div className="h-[1px] w-10 bg-[#FACC15]" />
                    <p className="text-[11px] font-mono text-zinc-200 tracking-wider">
                      MIDNIGHT TOKYO
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-zinc-800/80 flex items-end justify-between font-mono">
                <div>
                  <span className="text-[9px] text-zinc-500 block">NO. 01 · PHOTO</span>
                  <span className="text-xs font-semibold text-zinc-200">STILLNESS</span>
                </div>
                <span className="text-[10px] text-[#FACC15]">★ STARRED</span>
              </div>
            </div>

            {/* 2. AUDIO / VINYL */}
            <div className="rounded-xl border border-zinc-800/90 bg-[#0d0d10] p-4 flex flex-col justify-between space-y-4 shadow-2xl">
              <div className="aspect-[3/4] rounded-lg bg-[#ffffff] p-4 flex flex-col items-center justify-center relative">
                <div className="relative w-28 h-28 rounded-full bg-[#111115] border border-zinc-800 shadow-xl flex items-center justify-center">
                  <div className="absolute inset-2.5 rounded-full border border-zinc-800/80" />
                  <div className="absolute inset-6 rounded-full border border-zinc-800/50" />
                  <div className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-300 flex items-center justify-center">
                    <Play size={12} className="text-zinc-950 translate-x-0.5 fill-zinc-950" />
                  </div>
                </div>
                <div className="w-28 mt-5 space-y-1.5">
                  <div className="w-full h-1 bg-zinc-200 rounded-full overflow-hidden">
                    <div className="w-2/3 h-full bg-zinc-900" />
                  </div>
                  <span className="text-[8px] font-mono text-zinc-500 tracking-widest block text-center">
                    AUDIO FRAGMENT
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-zinc-800/80 flex items-end justify-between font-mono">
                <div>
                  <span className="text-[9px] text-zinc-500 block">NO. 02 · SOUND</span>
                  <span className="text-xs font-semibold text-zinc-200">TAPE LOOP 04</span>
                </div>
                <span className="text-[10px] text-zinc-500">TOKYO</span>
              </div>
            </div>

            {/* 3. 3D SCULPTURE (.GLB) */}
            <div className="rounded-xl border border-zinc-800/90 bg-[#0d0d10] p-4 flex flex-col justify-between space-y-4 shadow-2xl">
              <div className="aspect-[3/4] rounded-lg bg-[#ffffff] p-4 flex flex-col items-center justify-center relative">
                <div className="w-24 h-24 rounded-2xl border-2 border-zinc-900 rotate-12 flex items-center justify-center relative bg-zinc-50 shadow-md">
                  <Box size={32} className="text-zinc-900 -rotate-12" strokeWidth={1.6} />
                </div>
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-zinc-900 text-[8px] font-mono text-zinc-100">
                  360° .GLB
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-800/80 flex items-end justify-between font-mono">
                <div>
                  <span className="text-[9px] text-zinc-500 block">NO. 03 · 3D</span>
                  <span className="text-xs font-semibold text-zinc-200">CAMBRIAN SHELL</span>
                </div>
                <span className="text-[10px] text-zinc-500">INTERACTIVE</span>
              </div>
            </div>

            {/* 4. TEXT FRAGMENT */}
            <div className="rounded-xl border border-zinc-800/90 bg-[#0d0d10] p-4 flex flex-col justify-between space-y-4 shadow-2xl">
              <div className="aspect-[3/4] rounded-lg bg-[#ffffff] p-5 flex flex-col justify-center text-zinc-900">
                <div className="border-t border-zinc-200 pt-3 space-y-2.5">
                  <span className="text-[8px] font-mono tracking-[0.2em] text-zinc-400 uppercase block">
                    TEXT FRAGMENT
                  </span>
                  <p className="text-xs font-sans leading-relaxed text-zinc-800 font-medium">
                    完成させる前に、まず棚に置く。
                    <br />
                    評価の数字は、7日後の自分に任せておけばいい。
                  </p>
                  <div className="border-b border-zinc-200 pt-2" />
                </div>
              </div>
              <div className="pt-2 border-t border-zinc-800/80 flex items-end justify-between font-mono">
                <div>
                  <span className="text-[9px] text-zinc-500 block">NO. 04 · TEXT</span>
                  <span className="text-xs font-semibold text-zinc-200">NOTE #12</span>
                </div>
                <span className="text-[10px] text-zinc-500">ANONYMOUS</span>
              </div>
            </div>
          </div>

          {/* 7-DAY DIGEST & SYNC バナー */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl border border-zinc-800/90 bg-[#0d0d11] p-6 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#FACC15] tracking-widest uppercase">
                  <Sparkles size={12} />
                  <span>7-DAY DIGEST</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100">
                  反響は7日後に一度だけ届く
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  リアルタイム通知を遮断し、1週間熟成された STARRED の記録だけを静かに受け取ります。
                </p>
              </div>
              <div className="shrink-0 w-16 h-16 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col items-center justify-center font-mono">
                <Star size={14} className="text-[#FACC15] fill-[#FACC15]" />
                <span className="text-xs font-bold text-[#FACC15] mt-1">7D</span>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-[#0d0d11] p-6 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#FACC15] tracking-widest uppercase">
                  <KeyRound size={12} />
                  <span>ZERO SIGN-UP</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100">
                  登録不要・端末間 SYNC LINK
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  メールもパスワードも不要。専用リンク1つで iPhone・iPad・PC の本棚をそのまま同期できます。
                </p>
              </div>
              <div className="shrink-0 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-300">
                ?key=...
              </div>
            </div>
          </div>
        </section>

        {/* 仕組み（HOW IT WORKS） */}
        <section className="py-16 md:py-20 border-b border-zinc-900 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
              HOW IT WORKS
            </p>
            <h2
              style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
              className="text-lg sm:text-xl font-bold tracking-wide text-zinc-100 uppercase"
            >
              MECHANICS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MECHANICS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-zinc-900 bg-[#0b0b0e] p-6 space-y-3"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#FACC15] font-bold">{item.step}</span>
                  <span className="text-zinc-500 tracking-widest">{item.label}</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-100">{item.title}</h3>
                <p className="text-xs text-zinc-400 leading-[1.85] font-normal">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* アルゴリズムなし・広告なし宣言 */}
        <section className="py-16 md:py-20 border-b border-zinc-900">
          <div className="max-w-2xl space-y-4">
            <p className="text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
              NO ALGORITHMS · NO METRICS
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-100 leading-snug">
              広告なし、おすすめ表示なし、公開いいね数なし
            </h2>
            <p className="text-sm text-zinc-400 leading-[1.95] font-normal">
              MYNE では、アルゴリズムによって特定の投稿が拡散されたり、数字の多さで優劣が可視化されたりすることはありません。あなたが目にするのは、同じ号に偶然居合わせた作り手たちの断片だけです。登録もログインも不要で、誰にでも開かれた静かな閲覧室として設計されています。
            </p>
          </div>
        </section>

        {/* 秘密（SECRETS — Are.na オマージュのマニフェスト） */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-12">
          <div className="space-y-2">
            <p className="text-[11px] font-mono tracking-[0.22em] text-[#FACC15] uppercase">
              SECRETS
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-100">
              秘密
            </h2>
          </div>

          <div className="space-y-10 max-w-2xl">
            {SECRETS.map((secret) => (
              <div key={secret.num} className="space-y-2.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-[#FACC15]">
                    {secret.num}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100">
                    {secret.title}
                  </h3>
                </div>
                <p className="text-sm text-zinc-400 leading-[1.9] pl-5 border-l border-zinc-800/90 font-normal">
                  {secret.body}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-3 font-mono text-xs">
            <Link
              href="/submit"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg bg-zinc-100 text-zinc-950 font-bold tracking-widest uppercase hover:bg-[#FACC15] transition-colors"
            >
              JOIN VOL.01 — SUBMIT NOW
            </Link>
            <Link
              href="/archive"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg border border-zinc-800 text-zinc-400 tracking-widest uppercase hover:border-[#FACC15] hover:text-[#FACC15] transition-colors"
            >
              MY ARCHIVE
            </Link>
          </div>
        </section>

        {/* フッター（奥付） */}
        <footer className="pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono text-zinc-500">
          <div className="space-y-1">
            <p className="text-zinc-400">MYNE — DIGITAL ZINE ARCHIVE</p>
            <p>Where fragments become starred. 50 Fragments / Vol · Weekly Release.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-[#FACC15] transition-colors">
              SHELF
            </Link>
            <Link href="/submit" className="hover:text-[#FACC15] transition-colors">
              SUBMIT
            </Link>
            <Link href="/archive" className="hover:text-[#FACC15] transition-colors">
              ARCHIVE
            </Link>
            <Link href="/privacy" className="hover:text-[#FACC15] transition-colors">
              PRIVACY
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}