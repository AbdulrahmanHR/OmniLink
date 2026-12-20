import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/locales/en/translation.json";
import es from "@/locales/es/translation.json";
import zh from "@/locales/zh/translation.json";
import km from "@/locales/km/translation.json";
import { getLanguageDir } from "@/lib/locales";

/**
 * Registered locales (M27). English is the source-of-truth / fallback; every
 * other locale in `LANGUAGES` (src/lib/locales.ts) is complete and held at
 * exact key-parity by the i18n gate in `tests/unit/translationStrings.test.ts`.
 * To add a locale, register it here, in `LANGUAGES` (including its `dir`), and
 * in that test's `LOCALES` map so the gate covers it.
 */
const resources = {
  en: { translation: en },
  es: { translation: es },
  zh: { translation: zh },
  km: { translation: km },
} as const;

/**
 * localStorage key the language store persists under — must match
 * `LANGUAGE_STORAGE_KEY` in `@/stores/language`. Duplicated here (rather than
 * imported) so `@/lib/i18n` stays free of a store→i18n→store import cycle: the
 * store imports this module to drive runtime switches, so this module must not
 * import the store.
 */
const LANGUAGE_STORAGE_KEY = "omnilink-language";

/**
 * Resolve the startup language from the persisted language store
 * (`omnilink-language`, written by `useLanguageStore`) so the very first render
 * is already in the operator's chosen language — never a hardcoded `lng`. Falls
 * back to English for a missing/garbage value or an unregistered code, and
 * tolerates a non-DOM (test/SSR) environment where `localStorage` is absent.
 */
function getInitialLanguage(): keyof typeof resources {
  try {
    const raw = globalThis.localStorage?.getItem(LANGUAGE_STORAGE_KEY);
    if (!raw) return "en";
    const code = (JSON.parse(raw) as { state?: { language?: string } })?.state
      ?.language;
    return code && code in resources ? (code as keyof typeof resources) : "en";
  } catch {
    return "en";
  }
}

/**
 * Mirror the active language onto `<html lang>` and `<html dir>` (WCAG 3.1.1):
 * screen readers pick pronunciation from `lang`, and `dir` is the seam for
 * right-to-left locales. Driven by i18next's own `languageChanged` event so
 * startup, runtime switches and fallbacks share one mechanism. No-op without a
 * DOM (tests/SSR).
 */
function applyDocumentLanguage(lng: string | undefined): void {
  // Prefer the language i18next actually renders: an unregistered code passed
  // to `changeLanguage` falls back to `en`, and `lang` must say so too.
  const code = i18n.resolvedLanguage ?? lng;
  if (!code || typeof document === "undefined") return;
  const root = document.documentElement;
  root.lang = code;
  root.dir = getLanguageDir(code);
}

i18n.on("languageChanged", applyDocumentLanguage);

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes
  },
  // NFR-I18N-03: Number/date/unit formatting uses the Intl API
  // (handled at component level, not in i18next config)
});

// Apply the startup language even if init resolved before the listener fired.
applyDocumentLanguage(i18n.language);

export default i18n;
