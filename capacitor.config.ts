import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.runtrack.app',
  appName: 'RunTrack',
  webDir: 'dist',
  android: {
    useLegacyBridge: true,
  },
};

export default config;
