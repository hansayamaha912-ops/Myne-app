import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function triggerStarHaptic() {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch {
    // ignore
  }
}

export async function triggerPageFlipHaptic() {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // ignore
  }
}

export async function triggerSuccessHaptic() {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // ignore
  }
}

/** 現在の通知許可状態を確認（Web環境では 'unsupported' を返す） */
export async function getDigestNotificationStatus(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) {
    return 'unsupported';
  }
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display === 'granted') return 'granted';
    if (perm.display === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

/** ユーザー操作を起点に通知許可をリクエスト */
export async function requestDigestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) {
    return false;
  }
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return true;
    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted';
  } catch {
    return false;
  }
}

/** 寄稿から7日後に ARCHIVE のダイジェストを開くローカル通知を予約 */
export async function scheduleWeeklyDigestNotification(postTitle: string) {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return;

    const triggerAt = new Date(Date.now() + SEVEN_DAYS_MS);
    const notificationId = Math.floor(Date.now() % 2147483647);

    await LocalNotifications.schedule({
      notifications: [
        {
          id: notificationId,
          title: 'MYNE — 7 DAYS DIGEST',
          body: `「${postTitle}」を収めた号の反響（STARRED）が静かに届いています。`,
          schedule: { at: triggerAt },
          extra: {
            route: '/archive?digest=1',
          },
        },
      ],
    });
  } catch (err) {
    console.error('Failed to schedule weekly digest notification:', err);
  }
}

/** 通知タップ時に指定のルート（/archive?digest=1）へ直行させるリスナー */
export function registerNotificationTapListener(onNavigate: (route: string) => void) {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) {
    return () => {};
  }

  let handle: { remove: () => Promise<void> } | null = null;

  LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
    const route = event?.notification?.extra?.route || '/archive?digest=1';
    onNavigate(route);
  }).then((listenerHandle) => {
    handle = listenerHandle;
  });

  return () => {
    if (handle) {
      handle.remove();
    }
  };
}