import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

/**
 * 作品ダブルタップ（STARRED）時の触覚フィードバック
 */
export async function triggerStarHaptic() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch (e) {
    console.warn('Haptics error:', e);
  }
}

/**
 * ページめくり完了時の軽い触覚フィードバック
 */
export async function triggerPageFlipHaptic() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch (e) {
    console.warn('Haptics error:', e);
  }
}

/**
 * 寄稿完了時に「7日後のSTARREDまとめレター」ローカル通知を予約する
 */
export async function scheduleWeeklyDigestNotification(postTitle: string) {
  if (!Capacitor.isNativePlatform()) return;

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') return;
    }

    // 7日後（604,800,000ミリ秒後）のDateを生成
    // ※動作テスト時は `7 * 24 * 60 * 60 * 1000` を `10 * 1000`（10秒後）に変えて確認可能
    const notifyAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const notificationId = Math.floor(Date.now() % 2147483647);

    await LocalNotifications.schedule({
      notifications: [
        {
          id: notificationId,
          title: 'MYNE — 7日目のまとめレターが届きました',
          body: `「${postTitle || '無題の断片'}」に集まった STARRED を開封しましょう。`,
          schedule: { at: notifyAt },
          sound: 'default',
          extra: { route: '/archive' },
        },
      ],
    });
  } catch (e) {
    console.warn('LocalNotification error:', e);
  }
}