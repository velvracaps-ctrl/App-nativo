import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.8f02a31caa2e46d682b90eb77dc34dbb',
  appName: 'TipsterMax',
  webDir: 'dist',
  server: {
    // URL de desenvolvimento — remova ou comente para build de produção
    // url: 'https://8f02a31c-aa2e-46d6-82b9-0eb77dc34dbb.lovableproject.com?forceHideBadge=true',
    // cleartext: true,
    androidScheme: 'https',
  },
  // Cor de fundo do webview — evita flash branco entre splash e app
  backgroundColor: '#0F172A',
  ios: {
    contentInset: 'always',
    backgroundColor: '#0F172A',
    // Habilita gesto de "swipe back" da borda esquerda (estilo iOS nativo)
    allowsLinkPreview: false,
  },
  android: {
    backgroundColor: '#0F172A',
    allowMixedContent: false,
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: false, // controlado manualmente em initNativeShell
      backgroundColor: '#0F172A',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0F172A',
      overlaysWebView: false,
    },
  }
};

export default config;
