import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

/**
 * The review step carries an always-on, non-dismissable notice that flashing has
 * never been exercised on real hardware, right above Start Flash. It is a
 * notice only: it must not disable or otherwise gate the button.
 */

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

const wizardState = vi.hoisted(() => ({
  brandId: "betafpv" as string | null,
  modelId: "betafpv-nano-tx-2400" as string | null,
  domain: "ISM2400" as string | null,
  firmwareVersion: "3.5.3" as string | null,
  localFirmwarePath: null as string | null,
  localFirmwareName: null as string | null,
  flashMethod: "wifi" as string | null,
  useTraditionalBinding: true,
  bindingPhrase: "",
  deviceIp: "10.0.0.1",
  flash: {
    status: "idle" as string,
    percent: 0,
    stage: null,
    etaSeconds: null,
    log: [] as unknown[],
    error: null,
    backupWarning: false,
  },
  // FR-FLASH-10: no identity guard has refused anything in these scenarios.
  identityRefusal: null,
  startFlash: vi.fn(),
  cancelFlash: vi.fn(),
  resetFlash: vi.fn(),
  reset: vi.fn(),
}));

const deviceState = vi.hoisted(() => ({
  status: "disconnected" as string,
  device: null as unknown,
  selectedPort: "/dev/ttyUSB0" as string | null,
}));

const wifiState = vi.hoisted(() => ({
  discovered: [] as unknown[],
  selectedId: null as string | null,
}));

vi.mock("@/stores", () => ({
  useWizardStore: (selector: (s: typeof wizardState) => unknown) =>
    selector(wizardState),
  useDeviceStore: (selector: (s: typeof deviceState) => unknown) =>
    selector(deviceState),
  useWifiStore: (selector: (s: typeof wifiState) => unknown) =>
    selector(wifiState),
}));
vi.mock("@/hooks", () => ({
  useDerivedUid: () => null,
  // No bridge operation running — the handshake is the only thing in the way.
  useSerialPortBusyReasonKey: () => null,
}));

import { StepReview } from "@/components/wizard/StepReview";

const TITLE = "wizard.review.untestedHardware.title";
const BODY = "wizard.review.untestedHardware.body";

describe("StepReview — untested-hardware warning", () => {
  it("renders an alert notice before the Start Flash button", () => {
    const html = renderToStaticMarkup(<StepReview />);
    const notice = html.indexOf('data-testid="review-untested-hardware-warning"');

    expect(notice).toBeGreaterThanOrEqual(0);
    expect(html.slice(notice - 40, notice)).toContain('role="alert"');
    expect(html).toContain(TITLE);
    expect(html).toContain(BODY);
    expect(notice).toBeLessThan(html.indexOf("wizard.flash.start"));
  });

  it("does not gate Start Flash and has no dismiss or checkbox control", () => {
    const html = renderToStaticMarkup(<StepReview />);
    const open = html.lastIndexOf("<button", html.indexOf("wizard.flash.start"));
    const tag = html.slice(open, html.indexOf(">", open));

    expect(/\sdisabled=""/.test(tag)).toBe(false);
    expect(html).not.toContain('type="checkbox"');
  });
});
