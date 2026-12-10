import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'world.myne.app',
  appName: 'MYNE',
  webDir: 'public',
  server: {
    url: 'https://myne.world',
    cleartext: false
  }
};

export default config;