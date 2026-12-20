/**
 * Locale metadata shared by `@/lib/i18n` and `@/stores/language`.
 *
 * Lives in its own module so both can import it without a store→i18n→store
 * cycle (`@/lib/i18n` deliberately does not import the store).
 *
 * `code` is the BCP-47 tag used as the `i18next` resource key and the persisted
 * value; `label` is the language's own endonym, shown identically in every UI
 * language; `dir` is the text direction applied to `<html dir>` (use `"rtl"` for
 * Arabic, Hebrew, Farsi, Urdu, ...). Add a locale here AND register its
 * `translation.json` resource in `@/lib/i18n` to expand the set.
 */
export const LANGUAGES = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
  { code: "zh", label: "中文", dir: "ltr" },
  { code: "km", label: "ខ្មែរ", dir: "ltr" },
] as const;

/** A supported UI-language code: the `code` of any entry in `LANGUAGES`. */
export type LanguageCode = (typeof LANGUAGES)[number]["code"];

/** Text direction of a registered locale. */
export type TextDirection = "ltr" | "rtl";

/**
 * Direction for an i18next language tag. Matches the registered locale by exact
 * code, then by primary subtag (`es-MX` -> `es`); unknown tags are `"ltr"`.
 */
export function getLanguageDir(lng: string | undefined): TextDirection {
  const primary = lng?.split("-")[0];
  const match = LANGUAGES.find((l) => l.code === lng || l.code === primary);
  return match?.dir ?? "ltr";
}
