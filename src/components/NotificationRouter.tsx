'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { registerNotificationTapListener } from '../lib/native';

export default function NotificationRouter() {
  const router = useRouter();

  useEffect(() => {
    const cleanup = registerNotificationTapListener((route) => {
      router.push(route);
    });
    return cleanup;
  }, [router]);

  return null;
}