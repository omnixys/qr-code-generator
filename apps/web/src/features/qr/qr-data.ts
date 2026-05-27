import type { QRFormValues } from "./types";

const normalizeUrl = (value: string) => {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const digitsAndPlus = (value: string) => value.replace(/[^\d+]/g, "");

const encodeParams = (params: Record<string, string>) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value.trim()) {
      search.set(key, value.trim());
    }
  });

  const serialized = search.toString();
  return serialized ? `?${serialized}` : "";
};

const escapeWifi = (value: string) => value.replace(/([\\;,:"])/g, "\\$1");
const escapeVCard = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").trim();

const formatCalendarDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
};

export function buildQrPayload(values: QRFormValues) {
  switch (values.type) {
    case "url":
      return normalizeUrl(values.url);
    case "text":
      return values.text.trim();
    case "email":
      return `mailto:${values.email.trim()}${encodeParams({
        subject: values.emailSubject,
        body: values.emailBody,
      })}`;
    case "phone":
      return `tel:${digitsAndPlus(values.phone)}`;
    case "sms":
      return `SMSTO:${digitsAndPlus(values.smsPhone)}:${values.smsMessage.trim()}`;
    case "whatsapp":
      return `https://wa.me/${digitsAndPlus(values.whatsappPhone).replace(
        /^\+/,
        "",
      )}${encodeParams({ text: values.whatsappMessage })}`;
    case "wifi":
      return `WIFI:T:${values.wifiEncryption};S:${escapeWifi(values.ssid)};P:${escapeWifi(
        values.wifiPassword,
      )};H:${values.wifiHidden ? "true" : "false"};`;
    case "vcard": {
      const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(values.lastName)};${escapeVCard(values.firstName)};;;`,
        `FN:${escapeVCard(fullName)}`,
        values.organization.trim() ? `ORG:${escapeVCard(values.organization)}` : "",
        values.vcardPhone.trim() ? `TEL:${escapeVCard(values.vcardPhone)}` : "",
        values.vcardEmail.trim() ? `EMAIL:${escapeVCard(values.vcardEmail)}` : "",
        values.vcardWebsite.trim() ? `URL:${normalizeUrl(values.vcardWebsite)}` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    }
    case "event":
      return [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `SUMMARY:${escapeVCard(values.eventTitle)}`,
        `DTSTART:${formatCalendarDate(values.eventStartsAt)}`,
        `DTEND:${formatCalendarDate(values.eventEndsAt)}`,
        values.eventLocation.trim() ? `LOCATION:${escapeVCard(values.eventLocation)}` : "",
        values.eventDescription.trim()
          ? `DESCRIPTION:${escapeVCard(values.eventDescription)}`
          : "",
        "END:VEVENT",
        "END:VCALENDAR",
      ]
        .filter(Boolean)
        .join("\n");
    case "location": {
      const latitude = values.latitude.trim();
      const longitude = values.longitude.trim();
      const label = values.locationLabel.trim();
      const query = label
        ? `?q=${encodeURIComponent(`${latitude},${longitude}(${label})`)}`
        : "";
      return `geo:${latitude},${longitude}${query}`;
    }
  }
}

export function createDownloadName(values: QRFormValues) {
  const raw =
    values.type === "url"
      ? values.url
      : values.type === "vcard"
        ? `${values.firstName}-${values.lastName}`
        : values.type === "event"
          ? values.eventTitle
          : values.type;

  const safe = raw
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);

  return safe ? `qr-${safe}` : "qr-studio";
}
