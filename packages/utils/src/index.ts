import { z } from "zod";

export const qrTypeValues = [
  "url",
  "text",
  "email",
  "phone",
  "sms",
  "whatsapp",
  "wifi",
  "vcard",
  "event",
  "pdf",
  "app",
  "location",
  "crypto",
  "social",
  "instagram",
  "tiktok",
  "linkedin",
  "spotify",
  "youtube",
  "json",
  "raw",
] as const;

export type QrType = (typeof qrTypeValues)[number];

export const qrTypeLabels: Record<QrType, string> = {
  url: "URL",
  text: "Text",
  email: "Email",
  phone: "Phone",
  sms: "SMS",
  whatsapp: "WhatsApp",
  wifi: "WiFi",
  vcard: "vCard",
  event: "Event",
  pdf: "PDF",
  app: "App Download",
  location: "Location",
  crypto: "Crypto Wallet",
  social: "Social Media",
  instagram: "Instagram",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  spotify: "Spotify",
  youtube: "YouTube",
  json: "JSON Payload",
  raw: "Raw Data",
};

export const qrPayloadSchema = z.object({
  type: z.enum(qrTypeValues),
  title: z.string().min(1).max(120),
  destination: z.string().min(1).max(4096),
  fallbackDestination: z.string().max(4096).optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
});

export type QrPayloadInput = z.infer<typeof qrPayloadSchema>;

export type DynamicQrRule = {
  id: string;
  label: string;
  enabled: boolean;
  kind:
    | "schedule"
    | "expiration"
    | "scanLimit"
    | "password"
    | "geo"
    | "device"
    | "abTest"
    | "retargeting";
  summary: string;
};

export type QrDesignerState = {
  foreground: string;
  background: string;
  accent: string;
  gradient: boolean;
  transparent: boolean;
  moduleShape: "square" | "rounded" | "circle" | "smooth" | "artistic" | "futuristic";
  eyeStyle: "classic" | "rounded" | "editorial" | "frame" | "capsule";
  logoScale: number;
  frame: "none" | "ticket" | "poster" | "product" | "wallet";
  errorCorrection: "L" | "M" | "Q" | "H";
};

export const defaultDesignerState: QrDesignerState = {
  foreground: "#101014",
  background: "#fffaf0",
  accent: "#c8a45d",
  gradient: true,
  transparent: false,
  moduleShape: "rounded",
  eyeStyle: "editorial",
  logoScale: 0.18,
  frame: "poster",
  errorCorrection: "H",
};

export type QrHealthScore = {
  readability: number;
  accessibility: number;
  printability: number;
  contrast: number;
  reliability: number;
  overall: number;
  warnings: string[];
  suggestions: string[];
};

export type CampaignSummary = {
  id: string;
  name: string;
  category: "event" | "restaurant" | "wedding" | "marketing" | "product" | "conference" | "business";
  scans: number;
  uniqueScans: number;
  conversionRate: number;
  status: "live" | "scheduled" | "paused" | "expired";
};

export function buildQrPayload(input: QrPayloadInput): string {
  const parsed = qrPayloadSchema.parse(input);

  switch (parsed.type) {
    case "email":
      return `mailto:${parsed.destination}`;
    case "phone":
      return `tel:${parsed.destination}`;
    case "sms":
      return `sms:${parsed.destination}`;
    case "whatsapp":
      return `https://wa.me/${parsed.destination.replace(/[^\d]/g, "")}`;
    case "wifi": {
      const ssid = String(parsed.metadata.ssid ?? parsed.destination);
      const password = String(parsed.metadata.password ?? "");
      const encryption = String(parsed.metadata.encryption ?? "WPA");
      return `WIFI:T:${encryption};S:${escapeWifi(ssid)};P:${escapeWifi(password)};;`;
    }
    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${parsed.metadata.name ?? parsed.title}`,
        `ORG:${parsed.metadata.company ?? ""}`,
        `TEL:${parsed.metadata.phone ?? ""}`,
        `EMAIL:${parsed.metadata.email ?? parsed.destination}`,
        "END:VCARD",
      ].join("\n");
    case "event":
      return [
        "BEGIN:VEVENT",
        `SUMMARY:${parsed.title}`,
        `LOCATION:${parsed.metadata.location ?? ""}`,
        `DTSTART:${parsed.metadata.startsAt ?? ""}`,
        `DTEND:${parsed.metadata.endsAt ?? ""}`,
        `URL:${parsed.destination}`,
        "END:VEVENT",
      ].join("\n");
    case "location":
      return `geo:${parsed.destination}`;
    case "json":
      return JSON.stringify({
        title: parsed.title,
        destination: parsed.destination,
        ...parsed.metadata,
      });
    case "raw":
    case "text":
      return parsed.destination;
    default:
      return parsed.destination;
  }
}

export function scoreQrHealth(design: QrDesignerState, payloadLength: number): QrHealthScore {
  const contrastRatio = getContrastRatio(design.foreground, design.background);
  const logoPenalty = design.logoScale > 0.24 ? 16 : design.logoScale > 0.18 ? 7 : 0;
  const payloadPenalty = payloadLength > 900 ? 16 : payloadLength > 500 ? 8 : 0;
  const shapePenalty = design.moduleShape === "artistic" || design.moduleShape === "futuristic" ? 6 : 0;
  const transparencyPenalty = design.transparent ? 5 : 0;
  const correctionBonus = design.errorCorrection === "H" ? 6 : design.errorCorrection === "Q" ? 3 : 0;

  const contrast = clamp(Math.round((contrastRatio / 7) * 100), 35, 100);
  const readability = clamp(92 + correctionBonus - logoPenalty - payloadPenalty - shapePenalty, 0, 100);
  const accessibility = clamp(contrast - (design.gradient ? 4 : 0), 0, 100);
  const printability = clamp(94 - transparencyPenalty - payloadPenalty - shapePenalty, 0, 100);
  const reliability = clamp(Math.round((readability + contrast + printability) / 3), 0, 100);
  const overall = Math.round((readability + accessibility + printability + contrast + reliability) / 5);

  const warnings: string[] = [];
  const suggestions: string[] = [];

  if (contrastRatio < 4.5) {
    warnings.push("Foreground and background contrast is below WCAG AA guidance.");
    suggestions.push("Use a darker foreground or lighter background before print export.");
  }

  if (design.logoScale > 0.22) {
    warnings.push("Logo coverage may interrupt data modules on dense codes.");
    suggestions.push("Keep center logos under 22% of the QR width or use higher error correction.");
  }

  if (payloadLength > 700) {
    warnings.push("Payload density is high and may reduce scan reliability on small prints.");
    suggestions.push("Use a dynamic short link for long payloads or exported PDFs.");
  }

  if (design.transparent) {
    suggestions.push("Test transparent exports against every placement background.");
  }

  if (warnings.length === 0) {
    suggestions.push("Design is ready for digital use and high-resolution export.");
  }

  return {
    readability,
    accessibility,
    printability,
    contrast,
    reliability,
    overall,
    warnings,
    suggestions,
  };
}

export function applyAiDesignPrompt(prompt: string): Partial<QrDesignerState> {
  const normalized = prompt.toLowerCase();

  if (normalized.includes("wedding") || normalized.includes("luxury") || normalized.includes("gold")) {
    return {
      foreground: "#111111",
      background: "#fff8e7",
      accent: "#caa75f",
      gradient: true,
      moduleShape: "smooth",
      eyeStyle: "editorial",
      frame: "poster",
      errorCorrection: "H",
    };
  }

  if (normalized.includes("neon") || normalized.includes("club") || normalized.includes("cyber")) {
    return {
      foreground: "#0c1020",
      background: "#e8fbff",
      accent: "#16d7c4",
      gradient: true,
      moduleShape: "futuristic",
      eyeStyle: "capsule",
      frame: "ticket",
      errorCorrection: "H",
    };
  }

  if (normalized.includes("restaurant") || normalized.includes("menu")) {
    return {
      foreground: "#24201d",
      background: "#fffaf2",
      accent: "#a85d36",
      gradient: false,
      moduleShape: "rounded",
      eyeStyle: "frame",
      frame: "product",
      errorCorrection: "Q",
    };
  }

  return {
    foreground: "#111827",
    background: "#f8fafc",
    accent: "#3b82f6",
    gradient: true,
    moduleShape: "rounded",
    eyeStyle: "rounded",
    errorCorrection: "Q",
  };
}

export function buildDynamicRules(): DynamicQrRule[] {
  return [
    {
      id: "schedule",
      label: "Activation schedule",
      enabled: true,
      kind: "schedule",
      summary: "Launches May 30 at 09:00 and rolls back automatically after the campaign.",
    },
    {
      id: "scan-limit",
      label: "Maximum scan limit",
      enabled: true,
      kind: "scanLimit",
      summary: "Stops redirecting after 250,000 scans and notifies owners.",
    },
    {
      id: "geo",
      label: "Geo restrictions",
      enabled: true,
      kind: "geo",
      summary: "Routes EU, US, and APAC traffic to localized destinations.",
    },
    {
      id: "device",
      label: "Device rules",
      enabled: true,
      kind: "device",
      summary: "iOS and Android scans deep-link to app stores; desktop opens web fallback.",
    },
    {
      id: "ab",
      label: "A/B destination test",
      enabled: true,
      kind: "abTest",
      summary: "Rotates three destinations and promotes the winner after statistical confidence.",
    },
    {
      id: "retargeting",
      label: "Retargeting pixels",
      enabled: true,
      kind: "retargeting",
      summary: "Meta, TikTok, Google Ads, and LinkedIn events fire after consent.",
    },
  ];
}

function escapeWifi(value: string): string {
  return value.replace(/[\\;,":]/g, "\\$&");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getContrastRatio(foreground: string, background: string): number {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);

  if (!fg || !bg) {
    return 7;
  }

  const fgLum = getRelativeLuminance(fg);
  const bgLum = getRelativeLuminance(bg);
  const light = Math.max(fgLum, bgLum);
  const dark = Math.min(fgLum, bgLum);

  return (light + 0.05) / (dark + 0.05);
}

function hexToRgb(hex: string): [number, number, number] | null {
  const normalized = hex.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(normalized)) {
    return null;
  }

  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function getRelativeLuminance([red, green, blue]: [number, number, number]): number {
  const channels = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
