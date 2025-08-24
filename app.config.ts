try { require('dotenv').config(); } catch { }

export default {
  expo: {
    name: 'Money Tug-of-War',
    slug: 'money-tug-of-war',
    scheme: process.env.APP_SCHEME || 'moneytug',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/moneybag.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/moneybag.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff'
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.moneytug.app'
    },
    android: {
      package: 'com.moneytug.app',
      adaptiveIcon: {
        foregroundImage: './assets/moneybag.png',
        backgroundColor: '#FFFFFF'
      }
    },
    web: {
      bundler: 'metro',
      favicon: './assets/moneybag.png'
    },
    plugins: [
      'expo-router',
      ['expo-notifications', { icon: './assets/moneybag.png', color: '#0EA5E9' }],
      'expo-secure-store'
    ],
    extra: {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      DEFAULT_PENALTY_CENTS: Number(process.env.DEFAULT_PENALTY_CENTS || 100)
    }
  }
};
