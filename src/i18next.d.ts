import "i18next";

/**
 * i18next 27 type-checks `t()` so a string with `{{variables}}` needs its
 * options at the call site. OmniLink resolves many keys dynamically (a key and
 * an optional `params` object travel together through `ReportTFn`-style
 * wrappers), which that check cannot follow. Keep the v26 typing; runtime
 * behaviour is unaffected.
 */
declare module "i18next" {
  interface CustomTypeOptions {
    strictInterpolationChecks: false;
  }
}
