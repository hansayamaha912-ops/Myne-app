'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../src/lib/supabase';
import { ensureCurrentWeeklyZine, MAX_POSTS_PER_ZINE } from '../../src/lib/zine-auto';
import {
  scheduleWeeklyDigestNotification,
  getDigestNotificationStatus,
  requestDigestNotificationPermission,
  triggerPageFlipHaptic,
  triggerStarHaptic,
  triggerSuccessHaptic,
} from '../../src/lib/native';
import { useLanguage } from '../../src/components/LanguageProvider';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  ArrowLeft,
  Loader2,
  Image as ImageIcon,
  Music,
  Film,
  Box,
  X,
  Check,
  Calendar,
  MapPin,
  Bell,
  BellRing,
  AlertCircle,
  FileText,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

type MediaType = 'image' | 'video' | 'audio' | 'model_3d' | 'text';
type EntryMode = 'file' | 'batch' | 'text';

type BatchItem = {
  id: string;
  file: File;
  mediaType: MediaType;
  previewUrl: string | null;
  title: string;
  caption: string;
};

const MAX_FILE_SIZE_MB = 50;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const MAX_BATCH_FILES = 20;

const submitCopy = {
  ja: {
    shelf: '本棚',
    headerTitle: '断片を寄稿',
    issue: '収録号',
    open: '受付中',
    loadingIssue: '収録号を読み込み中...',
    fragmentType: '形式',
    file: 'FILE',
    batch: 'BATCH',
    text: 'TEXT',
    dropTitle: 'ファイルをドロップ、またはタップして選択',
    batchDropTitle: '複数ファイルをドロップ、またはまとめて選択',
    dropSub: `PNG, JPG, GIF, MP4, MP3, M4A, WAV, WEBM, GLB（最大 ${MAX_FILE_SIZE_MB}MB）`,
    batchDropSub: `1度に最大 ${MAX_BATCH_FILES} ファイルまで（1ファイル最大 ${MAX_FILE_SIZE_MB}MB）`,
    batchRemaining: (n: number) => `今週号の残り枠: あと ${n} 件`,
    batchAddMore: 'さらに追加',
    batchClearAll: 'すべてクリア',
    batchTitlePlaceholder: '作品タイトル',
    batchCaptionPlaceholder: 'キャプション（任意）',
    batchSkippedSize: (count: number) =>
      `${count} 件のファイルが上限（${MAX_FILE_SIZE_MB}MB）を超えているためスキップされました。`,
    batchLimitReached: (max: number) => `一度に追加できるのは最大 ${max} 件までです。`,
    batchPublishing: (done: number, total: number) => `アップロード中 (${done} / ${total})...`,
    batchPublishBtn: (count: number) => `${count} 件をまとめて寄稿する`,
    batchFullError: '今週号はすでに満杯です。来週号の公開をお待ちください。',
    textPlaceholder: '詩、制作メモ、アイデアの断片、短いエッセイなど（白マットの1ページとして綴じられます）',
    textHint: '白マット タイポグラフィページ',
    coverArt: 'カバーアート',
    ready: '設定済み',
    optional: '任意',
    coverDesc: 'レコードジャケットとして見開きに表示されます',
    addJacket: 'ジャケット画像を追加',
    title: '作品名',
    titlePlaceholderText: '例: NIGHT NOTE #04',
    titlePlaceholderFile: '例: PLOOT',
    contributor: '投稿者名',
    contributorPlaceholder: '未入力の場合は ANONYMOUS',
    location: '拠点',
    locationPlaceholder: '例: TOKYO, SEOUL, LONDON...',
    caption: 'キャプション',
    captionPlaceholder: '着想、インスパイアなど（任意）',
    digestTitle: '7日後のダイジェスト通知',
    digestDesc: 'リアルタイム通知はオフのまま、7日後に STARRED のまとめだけを届けます',
    enable: '有効にする',
    digestActive: '7日後のダイジェスト通知は有効です',
    publishing: '公開中...',
    publishBtn: '今週号に寄稿する',
    agreePrefix: '寄稿により ',
    agreeLink: '利用規約（不適切コンテンツの禁止）およびプライバシーポリシー',
    agreeSuffix: ' に同意したものとみなされます。',
    modalPublished: 'PUBLISHED',
    modalTitle: '7日後に反響をまとめますか？',
    modalDesc:
      'リアルタイム通知は送らず、寄稿から7日後に集まった STARRED の記録だけを一度だけ静かに届けます。',
    modalEnable: '7日後ダイジェストを有効にする',
    modalSkip: '今はスキップ',
    sizeError: (mb: string) =>
      `ファイルサイズ（${mb}MB）が上限の ${MAX_FILE_SIZE_MB}MB を超えています。サイズを収めるか、圧縮してから再度選択してください。`,
    coverTypeError: 'カバーアートには画像ファイル（PNG, JPG, WebPなど）を選択してください。',
    coverSizeError: (mb: string) =>
      `カバー画像サイズ（${mb}MB）が上限の ${MAX_FILE_SIZE_MB}MB を超えています。圧縮してから再度選択してください。`,
    sizeLimitError: `ファイルサイズが上限（${MAX_FILE_SIZE_MB}MB）を超えています。サイズを収めるか、圧縮してから再度お試しください。`,
    issueError: '収録先の号を取得できませんでした',
    submitError: '寄稿の送信に失敗しました: ',
    networkFallback: '通信環境をご確認ください',
  },
  en: {
    shelf: 'SHELF',
    headerTitle: 'SUBMIT FRAGMENT',
    issue: 'ISSUE',
    open: 'OPEN',
    loadingIssue: 'LOADING ISSUE...',
    fragmentType: 'FRAGMENT TYPE',
    file: 'FILE',
    batch: 'BATCH',
    text: 'TEXT',
    dropTitle: 'DROP FILE OR TAP TO SELECT',
    batchDropTitle: 'DROP MULTIPLE FILES OR SELECT BATCH',
    dropSub: `PNG, JPG, GIF, MP4, MP3, M4A, WAV, WEBM, GLB (MAX ${MAX_FILE_SIZE_MB}MB)`,
    batchDropSub: `Up to ${MAX_BATCH_FILES} files at once (max ${MAX_FILE_SIZE_MB}MB each)`,
    batchRemaining: (n: number) => `Slots left in this issue: ${n}`,
    batchAddMore: 'ADD MORE',
    batchClearAll: 'CLEAR ALL',
    batchTitlePlaceholder: 'Fragment title',
    batchCaptionPlaceholder: 'Caption (optional)',
    batchSkippedSize: (count: number) =>
      `${count} file(s) exceeded the ${MAX_FILE_SIZE_MB}MB limit and were skipped.`,
    batchLimitReached: (max: number) => `You can add up to ${max} files per batch.`,
    batchPublishing: (done: number, total: number) => `UPLOADING (${done} / ${total})...`,
    batchPublishBtn: (count: number) => `PUBLISH ${count} FRAGMENTS`,
    batchFullError: 'This issue is already full. Please wait for the next weekly issue.',
    textPlaceholder: 'Poems, process notes, raw ideas, or short essays (framed as a white-mat page)',
    textHint: 'WHITE MAT TYPOGRAPHY PAGE',
    coverArt: 'COVER ART',
    ready: 'READY',
    optional: 'OPTIONAL',
    coverDesc: 'Displayed as a vinyl sleeve inside the spread',
    addJacket: 'ADD JACKET IMAGE',
    title: 'TITLE',
    titlePlaceholderText: 'e.g. NIGHT NOTE #04',
    titlePlaceholderFile: 'e.g. PLOOT',
    contributor: 'CONTRIBUTOR',
    contributorPlaceholder: 'Defaults to ANONYMOUS',
    location: 'LOCATION',
    locationPlaceholder: 'e.g. TOKYO, SEOUL, LONDON...',
    caption: 'CAPTION',
    captionPlaceholder: 'Inspiration, context, or notes (optional)',
    digestTitle: '7-DAY DIGEST',
    digestDesc: 'Real-time alerts stay muted; receive a single digest of stars after 7 days',
    enable: 'ENABLE',
    digestActive: '7-DAY DIGEST ACTIVE',
    publishing: 'PUBLISHING...',
    publishBtn: 'PUBLISH TO ISSUE',
    agreePrefix: 'By submitting, you agree to our ',
    agreeLink: 'Terms (no inappropriate content) & Privacy Policy',
    agreeSuffix: '.',
    modalPublished: 'PUBLISHED',
    modalTitle: 'Reflect on stars 7 days later?',
    modalDesc:
      'No real-time alerts. We will quietly deliver a single digest of the stars your fragment gathered seven days after posting.',
    modalEnable: 'ENABLE 7-DAY DIGEST',
    modalSkip: 'SKIP FOR NOW',
    sizeError: (mb: string) =>
      `File size (${mb}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please compress it and try again.`,
    coverTypeError: 'Please choose an image file (PNG, JPG, WebP, etc.) for cover art.',
    coverSizeError: (mb: string) =>
      `Cover image size (${mb}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please compress it and try again.`,
    sizeLimitError: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please compress it and try again.`,
    issueError: 'Could not load the current issue.',
    submitError: 'Submission failed: ',
    networkFallback: 'Please check your connection.',
  },
} as const;

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createClient();
  const { lang, toggleLang } = useLanguage();
  const c = submitCopy[lang];

  const [currentZine, setCurrentZine] = useState<any | null>(null);
  const [clientId, setClientId] = useState<string>('');

  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [caption, setCaption] = useState('');

  // 履歴候補用ステート
  const [authorHistory, setAuthorHistory] = useState<string[]>([]);
  const [locationHistory, setLocationHistory] = useState<string[]>([]);

  const [entryMode, setEntryMode] = useState<EntryMode>('file');
  const [file, setFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);

  // 一括投稿用ステート
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [isCoverDragging, setIsCoverDragging] = useState(false);
  const [coverSizeError, setCoverSizeError] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [notifStatus, setNotifStatus] = useState<'granted' | 'denied' | 'prompt' | 'unsupported'>('unsupported');
  const [requestingNotif, setRequestingNotif] = useState(false);
  const [postCompletePrompt, setPostCompletePrompt] = useState<{ zineId: string; postTitle: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let storedId = localStorage.getItem('zine_client_id');
    if (!storedId) {
      storedId = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('zine_client_id', storedId);
    }
    setClientId(storedId);

    const initCurrentIssue = async () => {
      const activeZine = await ensureCurrentWeeklyZine(supabase);
      if (activeZine) {
        setCurrentZine(activeZine);
      }
    };
    initCurrentIssue();

    const fetchInputHistory = async () => {
      try {
        const { data } = await supabase
          .from('input_history')
          .select('field_type, value')
          .order('use_count', { ascending: false })
          .order('last_used_at', { ascending: false })
          .limit(40);

        if (data) {
          setAuthorHistory(
            data
              .filter((row) => row.field_type === 'author_name')
              .map((row) => row.value)
              .slice(0, 20)
          );
          setLocationHistory(
            data
              .filter((row) => row.field_type === 'location')
              .map((row) => row.value)
              .slice(0, 20)
          );
        }
      } catch (err) {
        console.error('Failed to fetch input_history:', err);
      }
    };
    fetchInputHistory();

    getDigestNotificationStatus().then((status) => {
      setNotifStatus(status);
    });
  }, []);

  const handleEnableDigestNotification = async () => {
    if (requestingNotif) return;
    triggerPageFlipHaptic();
    setRequestingNotif(true);
    const granted = await requestDigestNotificationPermission();
    setRequestingNotif(false);
    if (granted) {
      triggerSuccessHaptic();
      setNotifStatus('granted');
      localStorage.setItem('myne_notif_prompted', 'true');
    } else {
      const latest = await getDigestNotificationStatus();
      setNotifStatus(latest);
      localStorage.setItem('myne_notif_prompted', 'true');
    }
  };

  const detectMediaType = async (targetFile: File): Promise<MediaType> => {
    const mime = targetFile.type.toLowerCase();
    const name = targetFile.name.toLowerCase();

    if (name.endsWith('.glb') || name.endsWith('.gltf')) return 'model_3d';
    if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(name)) return 'image';

    if (mime.includes('webm') || mime.includes('ogg') || /\.(webm|ogg)$/i.test(name)) {
      if (mime.startsWith('audio/')) return 'audio';

      return await new Promise<MediaType>((resolve) => {
        const tempVideo = document.createElement('video');
        const objectUrl = URL.createObjectURL(targetFile);
        tempVideo.preload = 'metadata';
        tempVideo.src = objectUrl;

        tempVideo.onloadedmetadata = () => {
          const hasVideoTrack = tempVideo.videoWidth > 0 && tempVideo.videoHeight > 0;
          URL.revokeObjectURL(objectUrl);
          resolve(hasVideoTrack ? 'video' : 'audio');
        };

        tempVideo.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve('audio');
        };
      });
    }

    if (mime.startsWith('audio/') || /\.(mp3|wav|m4a|aac)$/i.test(name)) return 'audio';
    if (mime.startsWith('video/') || /\.(mp4|mov)$/i.test(name)) return 'video';

    return 'image';
  };

  const handleFileProcess = async (selectedFile: File) => {
    setSizeError(null);

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      const actualMb = (selectedFile.size / (1024 * 1024)).toFixed(1);
      setFile(null);
      setPreviewUrl(null);
      setCoverFile(null);
      setCoverPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSizeError(c.sizeError(actualMb));
      return;
    }

    triggerPageFlipHaptic();
    const type = await detectMediaType(selectedFile);
    setMediaType(type);
    setFile(selectedFile);

    if (type !== 'audio') {
      setCoverFile(null);
      setCoverPreviewUrl(null);
      setCoverSizeError(null);
    }

    if (type === 'image' || type === 'video' || type === 'audio') {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleBatchFilesProcess = async (fileList: FileList | File[]) => {
    setBatchNotice(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const remainingCapacity = Math.max(0, MAX_BATCH_FILES - batchItems.length);
    if (remainingCapacity === 0) {
      setBatchNotice(c.batchLimitReached(MAX_BATCH_FILES));
      return;
    }

    const candidates = incoming.slice(0, remainingCapacity);
    let skippedSizeCount = 0;
    const newItems: BatchItem[] = [];

    for (const f of candidates) {
      if (f.size > MAX_FILE_SIZE_BYTES) {
        skippedSizeCount += 1;
        continue;
      }
      const detectedType = await detectMediaType(f);
      const baseTitle = f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      newItems.push({
        id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        file: f,
        mediaType: detectedType,
        previewUrl:
          detectedType === 'image' || detectedType === 'video' ? URL.createObjectURL(f) : null,
        title: baseTitle || 'UNTITLED',
        caption: '',
      });
    }

    if (newItems.length > 0) {
      triggerPageFlipHaptic();
      setBatchItems((prev) => [...prev, ...newItems]);
    }

    if (skippedSizeCount > 0) {
      setBatchNotice(c.batchSkippedSize(skippedSizeCount));
    } else if (incoming.length > remainingCapacity) {
      setBatchNotice(c.batchLimitReached(MAX_BATCH_FILES));
    }

    if (batchInputRef.current) batchInputRef.current.value = '';
  };

  const updateBatchItem = (id: string, patch: Partial<Pick<BatchItem, 'title' | 'caption'>>) => {
    setBatchItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeBatchItem = (id: string) => {
    triggerPageFlipHaptic();
    setBatchItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAllBatchItems = () => {
    triggerPageFlipHaptic();
    batchItems.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setBatchItems([]);
    setBatchNotice(null);
    if (batchInputRef.current) batchInputRef.current.value = '';
  };

  const handleCoverProcess = (selectedCover: File) => {
    setCoverSizeError(null);

    const isImage =
      selectedCover.type.startsWith('image/') ||
      /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(selectedCover.name);
    if (!isImage) {
      setCoverSizeError(c.coverTypeError);
      return;
    }

    if (selectedCover.size > MAX_FILE_SIZE_BYTES) {
      const actualMb = (selectedCover.size / (1024 * 1024)).toFixed(1);
      setCoverFile(null);
      setCoverPreviewUrl(null);
      if (coverInputRef.current) coverInputRef.current.value = '';
      setCoverSizeError(c.coverSizeError(actualMb));
      return;
    }

    triggerPageFlipHaptic();
    setCoverFile(selectedCover);
    setCoverPreviewUrl(URL.createObjectURL(selectedCover));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (entryMode === 'batch') {
        handleBatchFilesProcess(e.dataTransfer.files);
      } else {
        handleFileProcess(e.dataTransfer.files[0]);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleBatchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleBatchFilesProcess(e.target.files);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleCoverProcess(e.target.files[0]);
    }
  };

  const handleCoverDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCoverDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleCoverProcess(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    triggerPageFlipHaptic();
    setFile(null);
    setPreviewUrl(null);
    setSizeError(null);
    setCoverFile(null);
    setCoverPreviewUrl(null);
    setCoverSizeError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const clearCover = () => {
    triggerPageFlipHaptic();
    setCoverFile(null);
    setCoverPreviewUrl(null);
    setCoverSizeError(null);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const saveHistoryIfNeeded = async (trimmedAuthor: string, formattedLocation: string | null) => {
    try {
      if (trimmedAuthor && trimmedAuthor.toUpperCase() !== 'ANONYMOUS') {
        await supabase.rpc('upsert_input_history', {
          p_field_type: 'author_name',
          p_value: trimmedAuthor,
        });
      }
      if (formattedLocation) {
        await supabase.rpc('upsert_input_history', {
          p_field_type: 'location',
          p_value: formattedLocation,
        });
      }
    } catch (historyErr) {
      console.error('History upsert skipped:', historyErr);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentZine || uploading) return;

    const trimmedAuthor = authorName.trim();
    const formattedLocation = location.trim() ? location.trim().toUpperCase() : null;

    // --- 一括投稿（BATCH） ---
    if (entryMode === 'batch') {
      if (batchItems.length === 0) return;

      triggerStarHaptic();
      setUploading(true);
      setBatchNotice(null);

      try {
        const targetZine = await ensureCurrentWeeklyZine(supabase);
        if (!targetZine) throw new Error(c.issueError);

        const remainingSlots = Math.max(0, MAX_POSTS_PER_ZINE - (targetZine.currentCount ?? 0));
        if (remainingSlots === 0) {
          setBatchNotice(c.batchFullError);
          setUploading(false);
          return;
        }

        const targets = batchItems.slice(0, remainingSlots);
        setBatchProgress({ done: 0, total: targets.length });

        const rowsToInsert: any[] = [];
        for (let i = 0; i < targets.length; i++) {
          const item = targets[i];
          const fileExt = item.file.name.split('.').pop() || 'bin';
          const cleanFileName = `${Date.now()}_${i}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
          const filePath = `contributions/${cleanFileName}`;

          const { error: uploadError } = await supabase.storage
            .from('zine-media')
            .upload(filePath, item.file, {
              cacheControl: '3600',
              upsert: false,
            });

          if (uploadError) throw uploadError;

          const { data: publicUrlData } = supabase.storage
            .from('zine-media')
            .getPublicUrl(filePath);

          rowsToInsert.push({
            zine_id: targetZine.id,
            title: item.title.trim() || 'UNTITLED',
            author_name: trimmedAuthor || 'ANONYMOUS',
            location: formattedLocation,
            caption: item.caption.trim() || null,
            media_type: item.mediaType,
            media_url: publicUrlData.publicUrl,
            cover_url: null,
            client_id: clientId,
            is_hidden: false,
          });

          setBatchProgress({ done: i + 1, total: targets.length });
        }

        const { error: insertErr } = await supabase.from('posts').insert(rowsToInsert);
        if (insertErr) throw insertErr;

        await saveHistoryIfNeeded(trimmedAuthor, formattedLocation);
        triggerSuccessHaptic();

        const currentPerm = await getDigestNotificationStatus();
        const hasPromptedBefore = localStorage.getItem('myne_notif_prompted') === 'true';

        if (currentPerm === 'granted') {
          await scheduleWeeklyDigestNotification(rowsToInsert[0].title);
          setTimeout(() => router.push(`/zine/${targetZine.id}`), 550);
        } else if (currentPerm === 'prompt' && !hasPromptedBefore) {
          setUploading(false);
          setBatchProgress(null);
          setPostCompletePrompt({ zineId: targetZine.id, postTitle: rowsToInsert[0].title });
        } else {
          setTimeout(() => router.push(`/zine/${targetZine.id}`), 550);
        }
      } catch (err: any) {
        console.error('Batch submission failed:', err);
        alert(c.submitError + (err?.message || c.networkFallback));
        setUploading(false);
        setBatchProgress(null);
      }
      return;
    }

    // --- 通常投稿（FILE / TEXT） ---
    if (!title.trim()) return;
    if (entryMode === 'file' && !file) return;
    if (entryMode === 'text' && !caption.trim()) return;

    if (entryMode === 'file' && file && file.size > MAX_FILE_SIZE_BYTES) {
      setSizeError(c.sizeLimitError);
      return;
    }

    triggerStarHaptic();
    setUploading(true);
    setUploadProgress(15);

    try {
      const targetZine = await ensureCurrentWeeklyZine(supabase);
      if (!targetZine) throw new Error(c.issueError);

      let mediaUrl: string | null = null;
      let coverUrl: string | null = null;
      const resolvedMediaType: MediaType = entryMode === 'text' ? 'text' : mediaType;

      if (entryMode === 'file' && file) {
        const fileExt = file.name.split('.').pop() || 'bin';
        const cleanFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
        const filePath = `contributions/${cleanFileName}`;

        setUploadProgress(35);

        const { error: uploadError } = await supabase.storage
          .from('zine-media')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('zine-media')
          .getPublicUrl(filePath);

        mediaUrl = publicUrlData.publicUrl;

        if (mediaType === 'audio' && coverFile) {
          setUploadProgress(60);
          const coverExt = coverFile.name.split('.').pop() || 'jpg';
          const cleanCoverName = `cover_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${coverExt}`;
          const coverPath = `contributions/${cleanCoverName}`;

          const { error: coverUploadError } = await supabase.storage
            .from('zine-media')
            .upload(coverPath, coverFile, {
              cacheControl: '3600',
              upsert: false,
            });

          if (coverUploadError) throw coverUploadError;

          const { data: coverUrlData } = supabase.storage
            .from('zine-media')
            .getPublicUrl(coverPath);

          coverUrl = coverUrlData.publicUrl;
        }
      }

      setUploadProgress(80);

      const trimmedTitle = title.trim();
      const { error: postError } = await supabase.from('posts').insert([
        {
          zine_id: targetZine.id,
          title: trimmedTitle,
          author_name: trimmedAuthor || 'ANONYMOUS',
          location: formattedLocation,
          caption: caption.trim() || null,
          media_type: resolvedMediaType,
          media_url: mediaUrl,
          cover_url: coverUrl,
          client_id: clientId,
          is_hidden: false,
        },
      ]);

      if (postError) throw postError;

      await saveHistoryIfNeeded(trimmedAuthor, formattedLocation);

      setUploadProgress(100);
      triggerSuccessHaptic();

      const currentPerm = await getDigestNotificationStatus();
      const hasPromptedBefore = localStorage.getItem('myne_notif_prompted') === 'true';

      if (currentPerm === 'granted') {
        await scheduleWeeklyDigestNotification(trimmedTitle);
        setTimeout(() => {
          router.push(`/zine/${targetZine.id}`);
        }, 550);
      } else if (currentPerm === 'prompt' && !hasPromptedBefore) {
        setUploading(false);
        setPostCompletePrompt({ zineId: targetZine.id, postTitle: trimmedTitle });
      } else {
        setTimeout(() => {
          router.push(`/zine/${targetZine.id}`);
        }, 550);
      }
    } catch (err: any) {
      console.error('Submission failed:', err);
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('maximum allowed size') || msg.includes('413')) {
        setSizeError(c.sizeLimitError);
      } else {
        alert(c.submitError + (msg || c.networkFallback));
      }
      setUploading(false);
    }
  };

  const remainingSlots = currentZine
    ? Math.max(0, MAX_POSTS_PER_ZINE - (currentZine.currentCount ?? 0))
    : MAX_POSTS_PER_ZINE;

  const isSubmitReady =
    Boolean(currentZine) &&
    !uploading &&
    (entryMode === 'batch'
      ? batchItems.length > 0 && remainingSlots > 0
      : Boolean(title.trim()) &&
        (entryMode === 'text' ? Boolean(caption.trim()) : Boolean(file) && !sizeError));

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col justify-between px-6 md:px-12 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:py-12 relative selection:bg-zinc-800">
      {/* 初回寄稿完了時の通知案内モーダル */}
      <AnimatePresence>
        {postCompletePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="w-full max-w-sm bg-[#101014] border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl"
            >
              <div className="w-11 h-11 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] flex items-center justify-center">
                <BellRing size={20} />
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-mono tracking-[0.2em] text-[#FACC15] uppercase">
                  {c.modalPublished}
                </p>
                <h2 className="text-lg font-semibold text-zinc-100 leading-snug">
                  {c.modalTitle}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                  {c.modalDesc}
                </p>
              </div>

              <div className="space-y-2.5 pt-1 font-mono text-xs">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={requestingNotif}
                  onClick={async () => {
                    triggerPageFlipHaptic();
                    setRequestingNotif(true);
                    const granted = await requestDigestNotificationPermission();
                    localStorage.setItem('myne_notif_prompted', 'true');
                    if (granted) {
                      triggerSuccessHaptic();
                      await scheduleWeeklyDigestNotification(postCompletePrompt.postTitle);
                    }
                    setRequestingNotif(false);
                    router.push(`/zine/${postCompletePrompt.zineId}`);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#FACC15] text-zinc-950 font-bold tracking-[0.16em] uppercase hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(250,204,21,0.35)]"
                >
                  <Bell size={14} />
                  <span>{c.modalEnable}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => {
                    triggerPageFlipHaptic();
                    localStorage.setItem('myne_notif_prompted', 'true');
                    router.push(`/zine/${postCompletePrompt.zineId}`);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-zinc-500 hover:text-zinc-200 transition text-[11px] tracking-widest uppercase cursor-pointer"
                >
                  {c.modalSkip}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="max-w-2xl w-full mx-auto flex items-center justify-between pb-6 border-b border-zinc-900/90">
        <Link
          href="/"
          onClick={() => triggerPageFlipHaptic()}
          className="text-xs font-mono tracking-widest text-zinc-400 border border-transparent hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-95 transition-all duration-150 flex items-center gap-1.5 py-2 px-3 rounded-lg select-none"
        >
          <ArrowLeft size={14} /> {c.shelf}
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono tracking-[0.2em] text-zinc-500 uppercase hidden sm:inline">
            {c.headerTitle}
          </span>
          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              toggleLang();
            }}
            aria-label="言語を切り替え"
            className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
          >
            {lang === 'ja' ? 'EN' : 'JA'}
          </button>
        </div>
      </header>

      <div className="max-w-2xl w-full mx-auto my-8 flex-1">
        <form onSubmit={handleSubmit} className="space-y-6 font-sans">
          {/* 収録先の号 */}
          <div className="space-y-2">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] block">
              {c.issue}
            </label>
            <div className="w-full bg-[#101014] border border-zinc-800 text-zinc-200 rounded-lg px-4 py-3 text-xs font-mono flex items-center justify-between">
              {currentZine ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <Calendar size={14} className="text-emerald-400" />
                    <span className="font-semibold text-zinc-100">{currentZine.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500">
                      {currentZine.currentCount ?? 0} / {MAX_POSTS_PER_ZINE}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/50">
                      {c.open}
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-zinc-500 flex items-center gap-2">
                  <Loader2 size={13} className="animate-spin" /> {c.loadingIssue}
                </span>
              )}
            </div>
          </div>

          {/* 形式切り替え：FILE / BATCH / TEXT */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em]">
                {c.fragmentType} <span className="text-[#FACC15]">*</span>
              </label>

              <div className="inline-flex rounded-lg bg-zinc-950 border border-zinc-800 p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    triggerPageFlipHaptic();
                    setEntryMode('file');
                    setSizeError(null);
                  }}
                  className={`px-3 py-1 rounded-md tracking-wider uppercase transition-all cursor-pointer select-none ${
                    entryMode === 'file'
                      ? 'bg-[#FACC15] text-zinc-950 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {c.file}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerPageFlipHaptic();
                    setEntryMode('batch');
                    setSizeError(null);
                  }}
                  className={`px-3 py-1 rounded-md tracking-wider uppercase transition-all cursor-pointer select-none flex items-center gap-1 ${
                    entryMode === 'batch'
                      ? 'bg-[#FACC15] text-zinc-950 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Layers size={10} />
                  <span>{c.batch}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerPageFlipHaptic();
                    setEntryMode('text');
                    setSizeError(null);
                  }}
                  className={`px-3 py-1 rounded-md tracking-wider uppercase transition-all cursor-pointer select-none flex items-center gap-1 ${
                    entryMode === 'text'
                      ? 'bg-[#FACC15] text-zinc-950 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <FileText size={10} />
                  <span>{c.text}</span>
                </button>
              </div>
            </div>

            {entryMode === 'file' && (
              <>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => {
                    if (!file) {
                      triggerPageFlipHaptic();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`group relative border-2 border-dashed rounded-xl p-6 transition-all duration-150 text-center flex flex-col items-center justify-center min-h-[200px] select-none ${
                    sizeError
                      ? 'border-rose-500/70 bg-rose-950/15'
                      : isDragging
                      ? 'border-[#FACC15] bg-[#FACC15]/10'
                      : file
                      ? 'border-zinc-700 bg-[#0d0d10]'
                      : 'border-zinc-800 bg-[#0c0c0f] hover:border-[#FACC15] hover:bg-[#FACC15]/5 active:border-[#FACC15] active:bg-[#FACC15]/10 active:scale-[0.985] cursor-pointer'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/mp4,video/webm,audio/mp3,audio/wav,audio/m4a,audio/mpeg,audio/x-m4a,audio/webm,.webm,.ogg,.glb,.gltf"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {file ? (
                    <div className="w-full flex flex-col items-center space-y-4">
                      <div className="relative max-h-52 max-w-full rounded-lg overflow-hidden border border-zinc-800 bg-black/60 flex items-center justify-center p-2">
                        {mediaType === 'image' && previewUrl && (
                          <img
                            src={previewUrl}
                            alt="Preview"
                            className="max-h-44 object-contain rounded"
                          />
                        )}

                        {mediaType === 'video' && previewUrl && (
                          <video
                            src={previewUrl}
                            controls
                            className="max-h-44 rounded"
                          />
                        )}

                        {mediaType === 'audio' && previewUrl && (
                          <div className="py-5 px-4 w-64 text-center space-y-2">
                            <Music className="w-7 h-7 mx-auto text-[#FACC15] animate-pulse" />
                            <audio src={previewUrl} controls className="w-full h-8" />
                          </div>
                        )}

                        {mediaType === 'model_3d' && (
                          <div className="py-8 px-6 text-center space-y-2">
                            <Box className="w-10 h-10 mx-auto text-cyan-400" />
                            <span className="text-xs font-mono text-zinc-300 block">
                              3D MODEL (.GLB / .GLTF)
                            </span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearFile();
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/80 hover:bg-[#FACC15] hover:text-zinc-950 active:bg-[#FACC15] active:text-zinc-950 active:scale-90 text-zinc-400 transition-all duration-150 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] uppercase font-semibold text-zinc-300">
                          {mediaType}
                        </span>
                        <span className="truncate max-w-[260px]">{file.name}</span>
                        <span className="text-zinc-600">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 pointer-events-none">
                      <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-400 group-hover:bg-[#FACC15] group-hover:text-zinc-950 group-hover:border-[#FACC15] group-active:bg-[#FACC15] group-active:text-zinc-950 group-active:border-[#FACC15] transition-colors duration-150">
                        <UploadCloud size={20} />
                      </div>
                      <div className="space-y-1 font-mono">
                        <p className="text-xs tracking-wider text-zinc-300 group-hover:text-[#FACC15] group-active:text-[#FACC15] transition-colors duration-150 uppercase">
                          {c.dropTitle}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          {c.dropSub}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {sizeError && (
                  <div className="rounded-xl border border-rose-500/50 bg-rose-950/35 px-4 py-3 text-xs text-rose-200 leading-relaxed flex items-start gap-2.5">
                    <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                    <span>{sizeError}</span>
                  </div>
                )}
              </>
            )}

            {entryMode === 'batch' && (
              <div className="space-y-3">
                <input
                  ref={batchInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/mp4,video/webm,audio/mp3,audio/wav,audio/m4a,audio/mpeg,audio/x-m4a,audio/webm,.webm,.ogg,.glb,.gltf"
                  onChange={handleBatchInputChange}
                  className="hidden"
                />

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => {
                    triggerPageFlipHaptic();
                    batchInputRef.current?.click();
                  }}
                  className={`group border-2 border-dashed rounded-xl p-6 text-center flex flex-col items-center justify-center transition-all duration-150 cursor-pointer select-none ${
                    batchItems.length > 0 ? 'min-h-[110px]' : 'min-h-[190px]'
                  } ${
                    isDragging
                      ? 'border-[#FACC15] bg-[#FACC15]/10'
                      : 'border-zinc-800 bg-[#0c0c0f] hover:border-[#FACC15] hover:bg-[#FACC15]/5'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-2 text-zinc-400 group-hover:bg-[#FACC15] group-hover:text-zinc-950 group-hover:border-[#FACC15] transition-colors">
                    <Layers size={18} />
                  </div>
                  <p className="text-xs font-mono tracking-wider text-zinc-300 group-hover:text-[#FACC15] uppercase">
                    {batchItems.length > 0 ? c.batchAddMore : c.batchDropTitle}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-500 mt-1">
                    {c.batchDropSub} · {c.batchRemaining(remainingSlots)}
                  </p>
                </div>

                {batchNotice && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                    <AlertCircle size={14} className="text-amber-400 shrink-0" />
                    <span>{batchNotice}</span>
                  </div>
                )}

                {batchItems.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 px-1">
                      <span>{batchItems.length} / {MAX_BATCH_FILES} FILES</span>
                      <button
                        type="button"
                        onClick={clearAllBatchItems}
                        className="text-zinc-400 hover:text-rose-400 underline underline-offset-4 cursor-pointer"
                      >
                        {c.batchClearAll}
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                      {batchItems.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-zinc-800 bg-[#0d0d11] p-3 flex items-start gap-3"
                        >
                          <div className="w-16 h-16 rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {item.mediaType === 'image' && item.previewUrl ? (
                              <img src={item.previewUrl} alt="" className="w-full h-full object-cover" />
                            ) : item.mediaType === 'video' ? (
                              <Film size={20} className="text-zinc-400" />
                            ) : item.mediaType === 'audio' ? (
                              <Music size={20} className="text-[#FACC15]" />
                            ) : (
                              <Box size={20} className="text-cyan-400" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => updateBatchItem(item.id, { title: e.target.value })}
                              placeholder={c.batchTitlePlaceholder}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15]"
                            />
                            <input
                              type="text"
                              value={item.caption}
                              onChange={(e) => updateBatchItem(item.id, { caption: e.target.value })}
                              placeholder={c.batchCaptionPlaceholder}
                              className="w-full bg-zinc-950/60 border border-zinc-800/70 rounded-md px-2.5 py-1 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15]"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => removeBatchItem(item.id)}
                            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/40 cursor-pointer shrink-0"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {entryMode === 'text' && (
              <div className="space-y-2">
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={8}
                  maxLength={2000}
                  required
                  placeholder={c.textPlaceholder}
                  className="w-full bg-[#101014] border border-zinc-800 text-zinc-100 rounded-xl p-4 text-sm font-sans leading-relaxed placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors duration-150 resize-y"
                />
                <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                  <span>{c.textHint}</span>
                  <span>{caption.length} / 2000</span>
                </div>
              </div>
            )}
          </div>

          {/* オーディオ用カバーアート（FILEモード時のみ） */}
          <AnimatePresence>
            {entryMode === 'file' && file && mediaType === 'audio' && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsCoverDragging(true);
                  }}
                  onDragLeave={() => setIsCoverDragging(false)}
                  onDrop={handleCoverDrop}
                  className={`p-4 rounded-xl border transition-colors duration-150 space-y-3 ${
                    isCoverDragging
                      ? 'border-[#FACC15] bg-[#FACC15]/10'
                      : 'border-zinc-800/90 bg-[#0b0b0e]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-zinc-300 uppercase tracking-[0.18em] flex items-center gap-1.5">
                      <ImageIcon size={13} className="text-[#FACC15]" />
                      <span>{c.coverArt}</span>
                    </label>
                    {coverPreviewUrl ? (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <Check size={11} /> {c.ready}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">
                        {c.optional}
                      </span>
                    )}
                  </div>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="hidden"
                  />

                  {coverPreviewUrl ? (
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 rounded-md overflow-hidden border border-zinc-700 bg-black flex-shrink-0">
                        <img
                          src={coverPreviewUrl}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearCover}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/80 text-zinc-300 hover:bg-[#FACC15] hover:text-zinc-950 active:bg-[#FACC15] active:text-zinc-950 active:scale-90 transition-all duration-150 cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </div>
                      <div className="text-xs font-mono text-zinc-400 space-y-1">
                        <p className="text-zinc-200 truncate max-w-[240px]">{coverFile?.name}</p>
                        <p className="text-[10px] text-zinc-500">{c.coverDesc}</p>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        triggerPageFlipHaptic();
                        coverInputRef.current?.click();
                      }}
                      className="w-full py-3.5 px-4 rounded-lg border border-dashed border-zinc-800 hover:border-[#FACC15] hover:text-[#FACC15] hover:bg-[#FACC15]/5 active:border-[#FACC15] active:bg-[#FACC15]/10 active:text-[#FACC15] active:scale-[0.985] bg-[#0f0f13] text-[11px] font-mono tracking-wider uppercase text-zinc-400 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer select-none"
                    >
                      <ImageIcon size={14} />
                      <span>{c.addJacket}</span>
                    </button>
                  )}

                  {coverSizeError && (
                    <p className="text-[11px] text-rose-300 leading-relaxed">{coverSizeError}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 作品名（FILE / TEXT モード時のみ表示。BATCHは各カードで入力） */}
          {entryMode !== 'batch' && (
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] block">
                {c.title} <span className="text-[#FACC15]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={entryMode === 'text' ? c.titlePlaceholderText : c.titlePlaceholderFile}
                required
                className="w-full bg-[#101014] border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-xs font-sans placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors duration-150"
              />
            </div>
          )}

          {/* 名義 ＆ 拠点（共通・履歴プルダウン＋ワンタップ選択チップ付き） */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] block">
                {c.contributor}
              </label>
              <input
                type="text"
                list="author-history-list"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={c.contributorPlaceholder}
                className="w-full bg-[#101014] border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-xs font-mono placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors duration-150"
              />
              <datalist id="author-history-list">
                {authorHistory.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {authorHistory.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {authorHistory.slice(0, 8).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        triggerPageFlipHaptic();
                        setAuthorName(name);
                      }}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                        authorName === name
                          ? 'bg-[#FACC15] text-zinc-950 border-[#FACC15] font-bold'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-[#FACC15] hover:text-[#FACC15]'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] flex items-center gap-1">
                <MapPin size={11} className="text-zinc-500" />
                <span>{c.location}</span>
              </label>
              <input
                type="text"
                list="location-history-list"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={c.locationPlaceholder}
                className="w-full bg-[#101014] border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-xs font-mono placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors duration-150"
              />
              <datalist id="location-history-list">
                {locationHistory.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
              {locationHistory.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {locationHistory.slice(0, 8).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        triggerPageFlipHaptic();
                        setLocation(loc);
                      }}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                        location.toUpperCase() === loc.toUpperCase()
                          ? 'bg-[#FACC15] text-zinc-950 border-[#FACC15] font-bold'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-[#FACC15] hover:text-[#FACC15]'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CAPTION（FILEモード時のみ） */}
          {entryMode === 'file' && (
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] block">
                {c.caption}
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                placeholder={c.captionPlaceholder}
                className="w-full bg-[#101014] border border-zinc-800 text-zinc-100 rounded-lg p-3 text-xs font-sans placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors duration-150 resize-none"
              />
            </div>
          )}

          {/* 7日後ダイジェスト通知のオプトインバー */}
          {notifStatus === 'prompt' && (
            <div className="rounded-xl border border-zinc-800/90 bg-[#0c0c10] p-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[11px] font-mono tracking-wider text-zinc-200 flex items-center gap-1.5 uppercase">
                  <Bell size={12} className="text-[#FACC15]" />
                  <span>{c.digestTitle}</span>
                </p>
                <p className="text-[11px] text-zinc-500 font-normal">{c.digestDesc}</p>
              </div>
              <button
                type="button"
                onClick={handleEnableDigestNotification}
                disabled={requestingNotif}
                className="shrink-0 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 text-[11px] font-mono tracking-wider uppercase text-zinc-200 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:scale-95 transition-all cursor-pointer select-none"
              >
                {requestingNotif ? '...' : c.enable}
              </button>
            </div>
          )}

          {notifStatus === 'granted' && (
            <div className="rounded-xl border border-zinc-900 bg-[#0a0a0d] px-4 py-2.5 flex items-center gap-2 text-[11px] font-mono tracking-wider text-zinc-500">
              <Check size={12} className="text-[#FACC15]" />
              <span>{c.digestActive}</span>
            </div>
          )}

          <motion.button
            type="submit"
            whileTap={isSubmitReady ? { scale: 0.96 } : undefined}
            disabled={!isSubmitReady}
            className="w-full py-3.5 rounded-lg bg-zinc-100 text-zinc-950 font-mono font-bold text-xs tracking-[0.2em] uppercase hover:bg-[#FACC15] hover:shadow-[0_0_20px_rgba(250,204,21,0.45)] active:bg-[#FACC15] active:shadow-[0_0_24px_rgba(250,204,21,0.55)] disabled:opacity-30 disabled:pointer-events-none transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md select-none"
          >
            {uploading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>
                  {entryMode === 'batch' && batchProgress
                    ? c.batchPublishing(batchProgress.done, batchProgress.total)
                    : `${c.publishing} ${uploadProgress}%`}
                </span>
              </>
            ) : entryMode === 'batch' ? (
              <span>{c.batchPublishBtn(Math.min(batchItems.length, remainingSlots))}</span>
            ) : (
              <span>{c.publishBtn}</span>
            )}
          </motion.button>

          <p className="text-[10px] text-zinc-500 text-center font-mono leading-relaxed">
            {c.agreePrefix}
            <Link
              href="/privacy"
              onClick={() => triggerPageFlipHaptic()}
              className="underline underline-offset-4 hover:text-[#FACC15] active:text-[#FACC15] transition-colors"
            >
              {c.agreeLink}
            </Link>
            {c.agreeSuffix}
          </p>
        </form>
      </div>

      <footer className="max-w-2xl w-full mx-auto pt-6 border-t border-zinc-900/90 text-center text-[10px] font-mono text-zinc-600">
        MYNE SUBMISSION ARCHIVE · 2026
      </footer>
    </main>
  );
}