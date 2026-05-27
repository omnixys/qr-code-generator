export type ScanEvent = {
  id: string;
  qrId: string;
  campaignId: string;
  country: string;
  city: string;
  device: "iOS" | "Android" | "Desktop" | "Tablet";
  browser: "Safari" | "Chrome" | "Firefox" | "Edge" | "Other";
  occurredAt: string;
  consent: {
    analytics: boolean;
    marketing: boolean;
  };
};

export type ScanAggregate = {
  label: string;
  scans: number;
  unique: number;
  conversions: number;
};

export function summarizeScans(events: ScanEvent[]): ScanAggregate[] {
  const buckets = new Map<string, ScanAggregate>();

  for (const event of events) {
    const label = event.occurredAt.slice(0, 10);
    const current = buckets.get(label) ?? {
      label,
      scans: 0,
      unique: 0,
      conversions: 0,
    };

    current.scans += 1;
    current.unique += event.id.endsWith("0") ? 0 : 1;
    current.conversions += event.consent.marketing ? 1 : 0;
    buckets.set(label, current);
  }

  return [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label));
}
