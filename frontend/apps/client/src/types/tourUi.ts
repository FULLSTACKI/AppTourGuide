// ─── Tour UI Shared Types & Constants ────────────────────────────────────────
// Consumed by: useTourMap hook, WelcomeOnboarding, MapLanguageSelector

/** Language option displayed in pickers and the onboarding screen. */
export interface LanguageOption {
  code: string;
  flag: string;
  nativeName: string;
  englishName: string;
}

/** All supported guide languages. */
export const LANGUAGES: LanguageOption[] = [
  { code: 'en', flag: '🇺🇸', nativeName: 'English',    englishName: 'English'    },
  { code: 'vi', flag: '🇻🇳', nativeName: 'Tiếng Việt', englishName: 'Vietnamese' },
  { code: 'ja', flag: '🇯🇵', nativeName: '日本語',       englishName: 'Japanese'   },
  { code: 'ko', flag: '🇰🇷', nativeName: '한국어',       englishName: 'Korean'     },
  { code: 'zh', flag: '🇨🇳', nativeName: '中文',         englishName: 'Chinese'    },
];

/**
 * Maps our short lang codes to BCP-47 speech synthesis locale tags
 * used by the Web Speech API.
 */
export const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  vi: 'vi-VN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-CN',
};
