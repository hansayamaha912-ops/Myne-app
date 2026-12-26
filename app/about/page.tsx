'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { triggerPageFlipHaptic } from '../../src/lib/native';
import { useLanguage } from '../../src/components/LanguageProvider';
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

// MYNE 実アプリアイコン（public/AppIcon.png）
function MyneLogoMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <img
      src="/AppIcon.png"
      alt="MYNE"
      className={`${className} rounded-[6px] object-cover shrink-0 shadow-[0_2px_10px_rgba(250,204,21,0.2)]`}
    />
  );
}

const aboutCopy = {
  ja: {
    openShelf: '本棚を開く',
    submit: '寄稿する',
    heroLabel: 'MYNE IS',
    manifestoList: [
      '公開の「いいね」数やリアルタイム通知のない、制作の断片を残すための静かなデジタルZINEアーカイブ',
      '流れの速いタイムラインからこぼれ落ちた断片を、毎週ページをめくる一冊に束ねるためのツールキット',
      '写真・3Dオブジェクト・音のスケッチ・言葉が、隣り合って並ぶ集合的な本棚',
    ],
    heroDesc:
      'MYNEは、写真家・3Dアーティスト・サウンドメーカー・デザイナー、そしてアルゴリズムによるフィードに疲れたすべての人のための場所です。未完成の断片を持ち寄り、毎週一冊のボリュームに綴じるための静かな部屋として作られました。',
    browseBtn: '本棚を眺める',
    submitBtn: '断片を寄稿する',
    howItWorks: '仕組み',
    paused: '一時停止中',
    autoPlaying: '自動再生中',
    steps: [
      {
        id: 'capture',
        title: 'Capture（残す）',
        desc: '画像・音源・3Dモデル（.glb）・テキストの断片を、そのまま今週号へ投稿。アカウント登録は不要です。',
        mobileBadge: 'SUBMIT · FILE / TEXT',
        mobileTitle: '未完成の断片を数秒で投稿',
        screenTag: 'ISSUE VOL.01 · SUBMIT',
      },
      {
        id: 'curate',
        title: 'Curate（束ねる）',
        desc: '毎週50の断片で一冊のデジタルZINEが完成します。すべての作品が白マットに収まり、本のようにページをめくれます。',
        mobileBadge: 'PAGE 04 / 50',
        mobileTitle: '白マットの額装とページめくり',
        screenTag: 'VOL.01 · WHITE MAT VIEWER',
      },
      {
        id: 'star',
        title: 'Star（留める）',
        desc: '公開のいいね数は完全に非表示。心に留まった断片に静かにスターを付け、自分のアーカイブに保存できます。',
        mobileBadge: '★ STARRED',
        mobileTitle: '数字を見せない、私的な保存',
        screenTag: 'PRIVATE APPRECIATION',
      },
      {
        id: 'reflect',
        title: 'Reflect（振り返る）',
        desc: 'リアルタイムの通知はオフ。投稿から7日後に一度だけ、その断片に集まったスターの記録が静かに届きます。',
        mobileBadge: '7-DAY DIGEST · NEW',
        mobileTitle: '7日後に一度だけ届く振り返り',
        screenTag: 'ARCHIVE · WEEKLY REFLECTION',
      },
    ],
    step0Label: '断片の種類',
    step0Hint: '最大 50MB · アカウント登録不要',
    step1Quote:
      '「完成する前の断片を本棚に置く。誰かの音や立体作品の隣に並んだとき、新しい文脈が立ち上がる。」',
    step2Title: '★ STARRED PRIVATELY',
    step2Desc: '公開のカウントは非表示。自分のアーカイブに静かに保存されます。',
    step3Title: '週間リフレクション',
    step3After: '投稿から7日後',
    specimensLabel: 'INSIDE THE ISSUE',
    specimensTitle: 'VISUAL SPECIMENS',
    specimensHint: '白マット額装 · 1冊あたり50の断片',
    textSampleLine1: '完成する前に、棚に置く。',
    textSampleLine2: '数字は7日後の自分に任せる。',
    digestTitle: '反響は7日後に一度だけ届く',
    digestDesc:
      'リアルタイムの通知はすべてオフ。一週間が経ったあと、集まったスターの記録を静かなダイジェストとして受け取ります。',
    zeroSignupTitle: 'ログイン不要 · 端末間 SYNC LINK',
    zeroSignupDesc:
      'メールアドレスもパスワードも不要。1つのリンクだけで、iPhone・iPad・PCの本棚を同期できます。',
    noAlgoLabel: 'NO ALGORITHMS · NO METRICS',
    noAlgoTitle: '広告も、おすすめ表示も、公開のいいね数もない',
    noAlgoDesc:
      'MYNEでは、アルゴリズムが特定の作品を優遇したり、人気順で並べ替えたりすることはありません。画面に並ぶのは、同じ号に他の作り手が置いた断片だけです。サインアップの壁はなく、誰にでも開かれた静かな閲覧室として設計されています。',
    secretsLabel: 'MANIFESTO',
    secretsTitle: 'Secrets',
    secrets: [
      {
        num: '1',
        title: '未完成のまま、本棚に置いておく',
        body: 'SNSのフィードはいつも完成された傑作を求めますが、本当に率直なアイデアは未完成の断片の中に宿っています。ボツにした構図、30秒の音のスケッチ、1行のメモも、白マットの中に収めれば一つのページになります。',
      },
      {
        num: '2',
        title: '投稿した直後の静けさを楽しむ',
        body: 'MYNEには公開のいいね数も、リアルタイム通知もありません。誰かがあなたの断片にスターを付けても、その記録が届くのは7日後に一度だけ。数字から離れて、また制作に戻ることができます。',
      },
      {
        num: '3',
        title: '「文脈は、隣のページから生まれる」',
        body: '写真、3D造形、音のループ、言葉の断片。異なるメディアが50ページの一冊に綴じ合わされるとき、一人の作り手だけでは設計できない思いがけない対話が生まれます。',
      },
      {
        num: '4',
        title: '覚えておくこと',
        body: '目的はフォロワー数を増やすことではありません。今まさに作っている「自分の断片」を、流れ去らない本棚の上に残しておくことです。',
      },
    ],
    joinBtn: 'VOL.01 に参加して寄稿する',
    myArchiveBtn: 'マイアーカイブ',
    footerTagline: '断片が、星になる場所。1冊50断片 · 毎週リリース。',
    shelf: 'SHELF',
    submitNav: 'SUBMIT',
    archiveNav: 'ARCHIVE',
    privacyNav: 'PRIVACY',
  },
  en: {
    openShelf: 'OPEN SHELF',
    submit: 'SUBMIT',
    heroLabel: 'MYNE IS',
    manifestoList: [
      'A quiet digital ZINE archive for preserving creative fragments without public like counts or real-time notifications',
      'A toolkit for assembling weekly page-flipping editions out of the scraps left behind by fast timelines',
      'A collective shelf where photography, 3D objects, sound sketches, and words sit side by side',
    ],
    heroDesc:
      'MYNE is built for photographers, 3D artists, sound makers, designers, and anyone tired of algorithmic feeds—a calm room to gather unfinished fragments and bind them into a single weekly volume.',
    browseBtn: 'BROWSE THE BOOKSHELF',
    submitBtn: 'SUBMIT A FRAGMENT',
    howItWorks: 'How it works',
    paused: 'PAUSED',
    autoPlaying: 'AUTO PLAYING',
    steps: [
      {
        id: 'capture',
        title: 'Capture',
        desc: 'Drop images, audio tracks, 3D models (.glb), or raw text fragments directly into the current weekly issue—no account sign-up required.',
        mobileBadge: 'SUBMIT · FILE / TEXT',
        mobileTitle: 'Publish raw fragments in seconds',
        screenTag: 'ISSUE VOL.01 · SUBMIT',
      },
      {
        id: 'curate',
        title: 'Curate',
        desc: 'Every week closes into a 50-fragment digital ZINE. Each work is mounted on a white mat and flipped through like a physical book.',
        mobileBadge: 'PAGE 04 / 50',
        mobileTitle: 'White-mat framing & page-flip reading',
        screenTag: 'VOL.01 · WHITE MAT VIEWER',
      },
      {
        id: 'star',
        title: 'Star',
        desc: 'Public counts are completely hidden. Quietly star the fragments that resonate with you and keep them in your personal archive.',
        mobileBadge: '★ STARRED',
        mobileTitle: 'Zero public metrics, private saving',
        screenTag: 'PRIVATE APPRECIATION',
      },
      {
        id: 'reflect',
        title: 'Reflect',
        desc: 'Real-time noise is muted. Seven days after publishing, a quiet reflection digest reveals the stars your fragment gathered over the week.',
        mobileBadge: '7-DAY DIGEST · NEW',
        mobileTitle: 'One quiet reflection after 7 days',
        screenTag: 'ARCHIVE · WEEKLY REFLECTION',
      },
    ],
    step0Label: 'FRAGMENT TYPE',
    step0Hint: 'MAX 50MB · ZERO ACCOUNT REQUIRED',
    step1Quote:
      '“Place the fragment on the shelf before it feels finished. New meaning appears when it sits beside someone else’s sound or sculpture.”',
    step2Title: '★ STARRED PRIVATELY',
    step2Desc: 'Public like counts stay hidden. Saved quietly to your personal archive.',
    step3Title: 'WEEKLY REFLECTION',
    step3After: '7 DAYS AFTER POST',
    specimensLabel: 'INSIDE THE ISSUE',
    specimensTitle: 'VISUAL SPECIMENS',
    specimensHint: 'WHITE MAT FRAMING · 50 FRAGMENTS PER VOLUME',
    textSampleLine1: 'Place it on the shelf before it is finished.',
    textSampleLine2: 'Leave the numbers for seven days from now.',
    digestTitle: 'Reflections arrive once after 7 days',
    digestDesc:
      'Real-time alerts are disabled. Receive a single quiet digest of accumulated stars after one week.',
    zeroSignupTitle: 'No login walls · Cross-device SYNC LINK',
    zeroSignupDesc:
      'No email or password required. Sync your shelf across iPhone, iPad, and desktop with a single link.',
    noAlgoLabel: 'NO ALGORITHMS · NO METRICS',
    noAlgoTitle: 'No ads, no personalized feeds, no public like counts',
    noAlgoDesc:
      'On MYNE, algorithms never push certain works over others or rank creators by popularity. Everything you see is simply what fellow makers placed into the same issue. Open to anyone without sign-up walls, built as a quiet reading room for creative fragments.',
    secretsLabel: 'MANIFESTO',
    secretsTitle: 'Secrets',
    secrets: [
      {
        num: '1',
        title: 'Leave your work unfinished on the shelf',
        body: 'Social feeds always demand polished masterpieces, yet the most honest ideas live inside unfinished fragments. Rejected compositions, 30-second sound sketches, or a single line of text become standalone pages once framed inside a white mat.',
      },
      {
        num: '2',
        title: 'Enjoy the silence right after you publish',
        body: 'MYNE has no public like counts and no real-time notifications. When someone stars your fragment, that reflection is delivered quietly only once—seven days later. Step away from the metrics and go back to making.',
      },
      {
        num: '3',
        title: '“Context emerges from neighboring pages”',
        body: 'Photography, 3D sculptures, sound loops, and written fragments. When disparate mediums are bound together inside a single 50-page issue, unexpected dialogues form that no single creator could design alone.',
      },
      {
        num: '4',
        title: 'Remember',
        body: 'The goal is not to grow a follower count. The goal is to preserve the fragments of who you are making right now on a shelf that does not scroll away.',
      },
    ],
    joinBtn: 'JOIN VOL.01 — SUBMIT NOW',
    myArchiveBtn: 'MY ARCHIVE',
    footerTagline: 'Where fragments become starred. 50 Fragments / Vol · Weekly Release.',
    shelf: 'SHELF',
    submitNav: 'SUBMIT',
    archiveNav: 'ARCHIVE',
    privacyNav: 'PRIVACY',
  },
} as const;

export default function AboutPage() {
  const { lang, toggleLang } = useLanguage();
  const c = aboutCopy[lang];
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % c.steps.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused, c.steps.length]);

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-[#FACC15] selection:text-zinc-950 px-6 md:px-12 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(4rem+env(safe-area-inset-bottom))]">
      {/* Top Navigation */}
      <header className="max-w-5xl mx-auto flex items-center justify-between pb-6 border-b border-zinc-900">
        <Link
          href="/"
          onClick={() => triggerPageFlipHaptic()}
          className="flex items-center gap-2.5 group text-zinc-100"
        >
          <MyneLogoMark className="w-6 h-6 group-hover:scale-105 transition-transform" />
          <span
            style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
            className="text-sm font-bold tracking-[0.14em] group-hover:text-[#FACC15] transition-colors"
          >
            MYNE
          </span>
        </Link>

        <div className="flex items-center gap-2.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              toggleLang();
            }}
            aria-label="言語を切り替え"
            className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2.5 py-2 rounded-lg cursor-pointer transition-colors"
          >
            {lang === 'ja' ? 'EN' : 'JA'}
          </button>
          <Link
            href="/"
            onClick={() => triggerPageFlipHaptic()}
            className="px-3.5 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] transition-colors whitespace-nowrap"
          >
            {c.openShelf}
          </Link>
          <Link
            href="/submit"
            onClick={() => triggerPageFlipHaptic()}
            className="px-3.5 py-2 rounded-lg bg-zinc-100 text-zinc-950 font-bold hover:bg-[#FACC15] transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>{c.submit}</span>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Hero Manifesto Section */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-10">
          <div className="space-y-6 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <MyneLogoMark className="w-5 h-5" />
              <p className="text-xs font-mono tracking-[0.22em] text-[#FACC15] uppercase">
                {c.heroLabel}
              </p>
            </div>

            <ol className="space-y-4 text-base sm:text-lg text-zinc-200 leading-relaxed font-normal">
              {c.manifestoList.map((text, i) => (
                <li key={i} className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-zinc-500 shrink-0">
                    {['a.', 'b.', 'c.'][i]}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <p className="text-sm text-zinc-400 leading-[1.9] pt-2">
              {c.heroDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs">
            <Link
              href="/"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg bg-[#FACC15] text-zinc-950 font-bold tracking-widest uppercase hover:brightness-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <BookOpen size={15} />
              <span>{c.browseBtn}</span>
            </Link>
            <Link
              href="/submit"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 tracking-widest uppercase hover:border-[#FACC15] hover:text-[#FACC15] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>{c.submitBtn}</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* How it works (Interactive Two-Device Showcase) */}
        <section
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="py-16 md:py-24 border-b border-zinc-900 space-y-10"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-wide">
              {c.howItWorks}
            </h2>
            <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
              {isPaused ? c.paused : c.autoPlaying} · 0{activeStep + 1} / 0{c.steps.length}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Desktop + iPhone Overlapping Mockups */}
            <div className="lg:col-span-8 relative pb-8 sm:pb-10 pr-0 sm:pr-4">
              {/* Desktop Frame */}
              <div className="rounded-2xl border border-zinc-800 bg-[#0b0b0f] shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-zinc-900 bg-zinc-950/90 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 tracking-widest">
                    MYNE ARCHIVE — {c.steps[activeStep].screenTag}
                  </span>
                  <span className="w-8" />
                </div>

                <div className="p-6 sm:p-10 min-h-[300px] sm:min-h-[360px] flex items-center justify-center bg-[#07070a] relative overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${lang}-${c.steps[activeStep].id}`}
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full max-w-md"
                    >
                      {activeStep === 0 && (
                        <div className="rounded-xl border border-zinc-800 bg-[#0e0e13] p-6 space-y-4">
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="text-zinc-400">{c.step0Label}</span>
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
                              {c.step0Hint}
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
                              {c.step1Quote}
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
                              {c.step2Title}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {c.step2Desc}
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
                                {c.step3Title}
                              </span>
                              <span className="text-xl font-bold text-[#FACC15]">
                                ★ 12 STARRED
                              </span>
                            </div>
                            <span className="text-[10px] text-zinc-400">
                              {c.step3After}
                            </span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Bottom-Left Overlapping iPhone Mockup */}
              <div className="hidden sm:block absolute -bottom-2 -left-4 w-56 rounded-[26px] border-2 border-zinc-800 bg-[#060608] p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.95)] z-20">
                <div className="w-12 h-1 rounded-full bg-zinc-800 mx-auto mb-3" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${lang}-m-${c.steps[activeStep].id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-2.5"
                  >
                    <span className="inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#FACC15] text-zinc-950">
                      {c.steps[activeStep].mobileBadge}
                    </span>
                    <p className="text-xs font-semibold text-zinc-100 leading-snug">
                      {c.steps[activeStep].mobileTitle}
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

            {/* Right: Vertical Timeline Selector */}
            <div className="lg:col-span-4 border-l border-zinc-800 pl-6 space-y-6">
              {c.steps.map((step, index) => {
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

        {/* Visual Specimens (4 Medium Cards) */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-mono tracking-[0.22em] text-[#FACC15] uppercase">
                {c.specimensLabel}
              </p>
              <h2
                style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
                className="text-lg sm:text-xl font-bold tracking-wide text-zinc-100 uppercase"
              >
                {c.specimensTitle}
              </h2>
            </div>
            <p className="text-xs font-mono text-zinc-500">
              {c.specimensHint}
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
                    {c.textSampleLine1}
                    <br />
                    {c.textSampleLine2}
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

          {/* 7-DAY DIGEST & SYNC Banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl border border-zinc-800/90 bg-[#0d0d11] p-6 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#FACC15] tracking-widest uppercase">
                  <Sparkles size={12} />
                  <span>7-DAY DIGEST</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100">
                  {c.digestTitle}
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {c.digestDesc}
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
                  {c.zeroSignupTitle}
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {c.zeroSignupDesc}
                </p>
              </div>
              <div className="shrink-0 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-300">
                ?key=...
              </div>
            </div>
          </div>
        </section>

        {/* No Algorithms / No Ads Declaration */}
        <section className="py-16 md:py-20 border-b border-zinc-900">
          <div className="max-w-2xl space-y-4">
            <p className="text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
              {c.noAlgoLabel}
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-100 leading-snug">
              {c.noAlgoTitle}
            </h2>
            <p className="text-sm text-zinc-400 leading-[1.95] font-normal">
              {c.noAlgoDesc}
            </p>
          </div>
        </section>

        {/* Secrets Manifesto */}
        <section className="py-16 md:py-24 border-b border-zinc-900 space-y-12">
          <div className="space-y-2">
            <p className="text-[11px] font-mono tracking-[0.22em] text-[#FACC15] uppercase">
              {c.secretsLabel}
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-100">
              {c.secretsTitle}
            </h2>
          </div>

          <div className="space-y-10 max-w-2xl">
            {c.secrets.map((secret) => (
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
              {c.joinBtn}
            </Link>
            <Link
              href="/archive"
              onClick={() => triggerPageFlipHaptic()}
              className="px-5 py-3 rounded-lg border border-zinc-800 text-zinc-400 tracking-widest uppercase hover:border-[#FACC15] hover:text-[#FACC15] transition-colors"
            >
              {c.myArchiveBtn}
            </Link>
          </div>
        </section>

        {/* Colophon Footer */}
        <footer className="pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono text-zinc-500">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-zinc-400">
              <MyneLogoMark className="w-4 h-4" />
              <span>MYNE — DIGITAL ZINE ARCHIVE</span>
            </div>
            <p>{c.footerTagline}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-[#FACC15] transition-colors">
              {c.shelf}
            </Link>
            <Link href="/submit" className="hover:text-[#FACC15] transition-colors">
              {c.submitNav}
            </Link>
            <Link href="/archive" className="hover:text-[#FACC15] transition-colors">
              {c.archiveNav}
            </Link>
            <Link href="/privacy" className="hover:text-[#FACC15] transition-colors">
              {c.privacyNav}
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}