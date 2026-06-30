import "dotenv/config";

export default {
  expo: {
    name: "triage-app",
    slug: "triage-app",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      package: "com.eduardomarschall.triageapp",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: ["expo-sqlite"],
    extra: {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      GEMINI_API_URL: process.env.GEMINI_API_URL,
      GEMINI_API_VERSION: process.env.GEMINI_API_VERSION,
      GEMINI_API_MODEL: process.env.GEMINI_API_MODEL,
      eas: {
        projectId: "e6eaf36a-b5a1-4ded-8d8d-dcd02732cbba",
      },
    },
  },
};
