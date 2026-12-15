'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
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

const SHOWCASE_STEPS = [
  {
    id: 'capture',
    title: 'Capture',
    subtitle: '断片を置く（File & Text）',
    desc: '写真、音源、3Dモデル（.glb）、そしてテキスト。アカウント登録なしで、手元の断片をそのまま今週の号に預けられます。',
    mobileBadge: 'SUBMIT · FILE / TEXT',
    mobileTitle: '未公開の断片をそのまま投稿',
    screenTag: 'ISSUE VOL.01 · SUBMIT',
    screenHeadline: 'DROP FRAGMENT OR WRITE TEXT',
    accent: '#FACC15',
  },
  {
    id: 'curate',
    title: 'Curate',
    subtitle: '50ページで1冊になる',
    desc: '毎週1冊だけ発行されるデジタルZINE。白マットの額縁に1点ずつ収められ、本のようにページをめくって鑑賞します。',
    mobileBadge: 'PAGE 04 / 50',
    mobileTitle: '白マットの額縁と紙めくり体験',
    screenTag: 'VOL.01 · WHITE MAT VIEWER',
    screenHeadline: 'NO INFINITE FEED. JUST ONE PAGE.',
    accent: '#FAFAFA',
  },
  {
    id: 'star',
    title: 'Star',
    subtitle: '公開いいね数なしの静かな記録',
    desc: '他人のいいね数は一切見えません。心が動いた断片にだけ、自分だけの STAR を静かに残します。',
    mobileBadge: '★ STARRED',
    mobileTitle: '公開数字ゼロ・自分だけの保存',
    screenTag: 'PRIVATE APPRECIATION',
    screenHeadline: 'WHERE FRAGMENTS BECOME STARRED',
    accent: '#FACC15',
  },
  {
    id: 'reflect',
    title: 'Reflect',
    subtitle: '7日後に一度だけ届く反響',
    desc: 'リアルタイム通知を遮断し、寄稿から7日が経過した作品に届いた STARRED の記録だけがまとめて届きます。',
    mobileBadge: '7-DAY DIGEST · NEW',
    mobileTitle: '1週間後に届く静かなダイジェスト',
    screenTag: 'ARCHIVE · WEEKLY REFLECTION',
    screenHeadline: '7-DAY QUIET REFLECTION DIGEST',
    accent: '#FACC15',
  },
];

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % SHOWCASE_STEPS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused]);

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

        {/* HOW IT WORKS（Are.na 風 自動切り替え＆クリック連動ショーケース） */}
        <section
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="py-16 md:py-24 border-b border-zinc-900 space-y-10"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-wide">
              How it works
            </h2>
            <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
              {isPaused ? 'PAUSED' : 'AUTO PLAYING'} · 0{activeStep + 1} / 0{SHOWCASE_STEPS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* 左側：デスクトップ＋iPhone 重ねモックアップ */}
            <div className="lg:col-span-8 relative pb-8 sm:pb-10 pr-0 sm:pr-4">
              {/* デスクトップ枠 */}
              <div className="rounded-2xl border border-zinc-800 bg-[#0b0b0f] shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden">
                {/* ブラウザ上部バー */}
                <div className="px-4 py-2.5 border-b border-zinc-900 bg-zinc-950/90 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 tracking-widest">
                    MYNE ARCHIVE — {SHOWCASE_STEPS[activeStep].screenTag}
                  </span>
                  <span className="w-8" />
                </div>

                {/* デスクトップ画面コンテンツ（切り替えアニメーション） */}
                <div className="p-6 sm:p-10 min-h-[300px] sm:min-h-[360px] flex items-center justify-center bg-[#07070a] relative overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={SHOWCASE_STEPS[activeStep].id}
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full max-w-md"
                    >
                      {activeStep === 0 && (
                        <div className="rounded-xl border border-zinc-800 bg-[#0e0e13] p-6 space-y-4">
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="text-zinc-400">FRAGMENT TYPE</span>
                            <div className="flex gap-1">
                              <span className="px-2 py-0.5 rounded bg-[#FACC15] text-zinc-950 font-bold">
                                FILE
                              </span>
                              <span className="px-2 py-0.5 rounded bg-zinc-900 text-zinc-400">
                                TEXT
                              </span>
                            </div>
                          </div>
                          <div className="border-2 border-dashed border-[#FACC15]/60 bg-[#FACC15]/5 rounded-xl p-6 text-center space-y-2 font-mono">
                            <p className="text-xs text-[#FACC15] tracking-wider">
                              DROP IMAGE / AUDIO / .GLB / TEXT
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              MAX 50MB · ZERO ACCOUNT REQUIRED
                            </p>
                          </div>
                        </div>
                      )}

                      {activeStep === 1 && (
                        <div className="rounded-xl border border-zinc-800 bg-[#0e0e13] p-5 space-y-3">
                          <div className="bg-[#ffffff] rounded-lg p-6 text-zinc-900 space-y-3 shadow-inner">
                            <span className="text-[9px] font-mono tracking-[0.22em] text-zinc-400 block">
                              WHITE MAT EDITION · NO. 04
                            </span>
                            <p className="text-sm font-sans font-medium leading-relaxed">
                              「完成させる前に、まず棚に置いてみる。隣り合う誰かの音や3Dと並ぶことで、新しい文脈が生まれる。」
                            </p>
                          </div>
                          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 pt-1">
                            <span>MIDNIGHT NOTE #04</span>
                            <span>PAGE 04 / 50</span>
                          </div>
                        </div>
                      )}

                      {activeStep === 2 && (
                        <div className="rounded-xl border border-zinc-800 bg-[#0e0e13] p-6 flex flex-col items-center text-center space-y-4">
                          <div className="w-16 h-16 rounded-2xl bg-[#FACC15]/15 border border-[#FACC15]/50 flex items-center justify-center shadow-[0_0_30px_rgba(250,204,21,0.25)]">
                            <Star size={28} className="text-[#FACC15] fill-[#FACC15]" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-mono font-bold tracking-[0.2em] text-[#FACC15]">
                              ★ STARRED PRIVATELY
                            </p>
                            <p className="text-xs text-zinc-400">
                              公開いいね数は非表示。あなたのアーカイブだけに静かに保存されます。
                            </p>
                          </div>
                        </div>
                      )}

                      {activeStep === 3 && (
                        <div className="rounded-xl border border-zinc-800 bg-[#0e0e13] p-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono tracking-[0.2em] text-[#FACC15]">
                              7-DAY DIGEST
                            </span>
                            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#FACC15] text-zinc-950">
                              NEW
                            </span>
                          </div>
                          <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4 flex items-center justify-between font-mono">
                            <div>
                              <span className="text-[10px] text-zinc-500 block">
                                WEEKLY REFLECTION
                              </span>
                              <span className="text-xl font-bold text-[#FACC15]">
                                ★ 12 STARRED
                              </span>
                            </div>
                            <span className="text-[10px] text-zinc-400">
                              7 DAYS AFTER POST
                            </span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* 左下に重なる iPhone モックアップ */}
              <div className="hidden sm:block absolute -bottom-2 -left-4 w-56 rounded-[26px] border-2 border-zinc-800 bg-[#060608] p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.95)] z-20">
                <div className="w-12 h-1 rounded-full bg-zinc-800 mx-auto mb-3" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={SHOWCASE_STEPS[activeStep].id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-2.5"
                  >
                    <span className="inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#FACC15] text-zinc-950">
                      {SHOWCASE_STEPS[activeStep].mobileBadge}
                    </span>
                    <p className="text-xs font-semibold text-zinc-100 leading-snug">
                      {SHOWCASE_STEPS[activeStep].mobileTitle}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                      <motion.div
                        key={`bar-${activeStep}`}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: isPaused ? 0 : 3.8, ease: 'linear' }}
                        className="h-full bg-[#FACC15]"
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* 右側：Are.na 風縦ライン＋ステップ一覧 */}
            <div className="lg:col-span-4 border-l border-zinc-800 pl-6 space-y-6">
              {SHOWCASE_STEPS.map((step, index) => {
                const isActive = index === activeStep;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      triggerPageFlipHaptic();
                      setActiveStep(index);
                    }}
                    className="block text-left w-full relative group cursor-pointer"
                  >
                    {/* 左側の縦ライン上のインジケータードット */}
                    <span
                      className={`absolute -left-[28.5px] top-1.5 w-2 h-2 rounded-full transition-all ${
                        isActive
                          ? 'bg-[#FACC15] scale-125 shadow-[0_0_10px_rgba(250,204,21,0.8)]'
                          : 'bg-zinc-700 group-hover:bg-zinc-500'
                      }`}
                    />
                    <div className="space-y-1.5">
                      <p
                        className={`text-sm font-semibold transition-colors ${
                          isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'
                        }`}
                      >
                        {step.title}
                      </p>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="text-xs text-zinc-400 leading-relaxed font-normal"
                        >
                          {step.desc}
                        </motion.p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ビジュアル・ショーケース（4つのメディア仕様） */}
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