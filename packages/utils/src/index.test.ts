import { describe, expect, it } from "vitest";
import { buildQrPayload, defaultDesignerState, scoreQrHealth } from "./index";

describe("buildQrPayload", () => {
  it("builds typed protocol payloads", () => {
    expect(
      buildQrPayload({
        type: "email",
        title: "Support",
        destination: "support@auric.example",
        metadata: {},
      }),
    ).toBe("mailto:support@auric.example");

    expect(
      buildQrPayload({
        type: "wifi",
        title: "Guest WiFi",
        destination: "Auric Guest",
        metadata: { password: "hello;world" },
      }),
    ).toContain("WIFI:T:WPA;S:Auric Guest;P:hello\\;world;;");
  });
});

describe("scoreQrHealth", () => {
  it("penalizes oversized logos and dense payloads", () => {
    const healthy = scoreQrHealth(defaultDesignerState, 120);
    const risky = scoreQrHealth({ ...defaultDesignerState, logoScale: 0.3 }, 1200);

    expect(healthy.overall).toBeGreaterThan(risky.overall);
    expect(risky.warnings.length).toBeGreaterThan(0);
  });
});
