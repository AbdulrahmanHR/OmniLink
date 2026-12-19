import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `<html lang>` / `<html dir>` follow the active i18next language (issue #27).
 * The vitest env is `node`, so a minimal `document` / `localStorage` is stubbed.
 * `@/lib/i18n` applies the persisted language at module init, so the startup
 * cases reset the module registry and import it fresh.
 */

let root: { lang: string; dir: string };

function persist(language: string) {
  const store: Record<string, string> = {
    "omnilink-language": JSON.stringify({ state: { language }, version: 0 }),
  };
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store[k] ?? null,
    setItem: () => {},
    removeItem: () => {},
  });
}

/**
 * Fresh module registry. `i18next` is an external singleton that
 * `vi.resetModules()` does not reset, so drop the listeners earlier imports
 * attached — otherwise they fire on the re-`init()` and mask a missing
 * startup apply.
 */
async function resetModules() {
  (await import("i18next")).default.off("languageChanged");
  vi.resetModules();
}

async function freshI18n() {
  await resetModules();
  return (await import("@/lib/i18n")).default;
}

beforeEach(() => {
  root = { lang: "en", dir: "ltr" };
  vi.stubGlobal("document", { documentElement: root });
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("html lang/dir sync", () => {
  it("follows runtime switches en -> es -> zh -> en", async () => {
    const i18n = await freshI18n();
    expect(root).toEqual({ lang: "en", dir: "ltr" });
    for (const code of ["es", "zh", "en"]) {
      await i18n.changeLanguage(code);
      expect(root.lang).toBe(code);
      expect(root.dir).toBe("ltr");
    }
  });

  it.each(["zh", "es"])("applies persisted %s at module init", async (code) => {
    persist(code);
    root.lang = "en";
    await freshI18n();
    expect(root.lang).toBe(code);
    expect(root.dir).toBe("ltr");
  });

  it("falls back to en for an unknown persisted code", async () => {
    persist("xx");
    root.lang = "";
    root.dir = "";
    await freshI18n();
    expect(root.lang).toBe("en");
    expect(root.dir).toBe("ltr");
  });

  it("follows the language store's setLanguage", async () => {
    await resetModules();
    const { useLanguageStore } = await import("@/stores/language");
    useLanguageStore.getState().setLanguage("es");
    await Promise.resolve();
    expect(root.lang).toBe("es");
  });

  it("reports the rendered fallback, not an unregistered runtime code", async () => {
    const i18n = await freshI18n();
    await i18n.changeLanguage("xx");
    expect(root).toEqual({ lang: "en", dir: "ltr" });
  });

  it("does not throw without a DOM", async () => {
    vi.unstubAllGlobals();
    await expect(freshI18n()).resolves.toBeDefined();
  });
});

describe("locale direction", () => {
  it("every registered locale declares a dir; unknown tags are ltr", async () => {
    const { LANGUAGES, getLanguageDir } = await import("@/lib/locales");
    for (const l of LANGUAGES) expect(["ltr", "rtl"]).toContain(l.dir);
    expect(getLanguageDir("es-MX")).toBe("ltr");
    expect(getLanguageDir("xx")).toBe("ltr");
    expect(getLanguageDir(undefined)).toBe("ltr");
  });
});
