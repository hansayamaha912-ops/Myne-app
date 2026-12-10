import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

/**
 * 作品ダブルタップ（STARRED）時の触覚フィードバック（強め・芯のある振動）
 */
export async function triggerStarHaptic() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch (e) {
    console.warn('Haptics error:', e);
  }
}

/**
 * ページめくり完了時の触覚フィードバック（紙をめくる手応え）
 */
export async function triggerPageFlipHaptic() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch (e) {
    console.warn('Haptics error:', e);
  }
}

/**
 * 寄稿完了から7日後に「STARREDまとめレター」のローカル通知を予約
 */
export async function scheduleWeeklyDigestNotification(postTitle: string) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') return;

    const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Date.now() % 100000000),
          title: 'MYNE — 7日間のレターが届きました',
          body: `あなたの作品「${postTitle}」に寄せられたSTARREDの記録がまとまりました。`,
          schedule: { at: sevenDaysLater },
          extra: { route: '/' },
        },
      ],
    });
  } catch (e) {
    console.warn('LocalNotifications error:', e);
  }
}