import { z } from "zod";
import { qrTypes, wifiEncryptionTypes } from "./types";

const qrTypeValues = qrTypes.map((type) => type.value) as [
  (typeof qrTypes)[number]["value"],
  ...(typeof qrTypes)[number]["value"][],
];

const withProtocol = (value: string) =>
  /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`;

const isValidUrl = (value: string) => {
  try {
    const parsed = new URL(withProtocol(value));
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
};

const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isFilled = (value: string) => value.trim().length > 0;

export const qrFormSchema = z
  .object({
    type: z.enum(qrTypeValues),
    url: z.string(),
    text: z.string(),
    email: z.string(),
    emailSubject: z.string(),
    emailBody: z.string(),
    phone: z.string(),
    smsPhone: z.string(),
    smsMessage: z.string(),
    whatsappPhone: z.string(),
    whatsappMessage: z.string(),
    ssid: z.string(),
    wifiPassword: z.string(),
    wifiEncryption: z.enum(wifiEncryptionTypes),
    wifiHidden: z.boolean(),
    firstName: z.string(),
    lastName: z.string(),
    organization: z.string(),
    vcardPhone: z.string(),
    vcardEmail: z.string(),
    vcardWebsite: z.string(),
    eventTitle: z.string(),
    eventLocation: z.string(),
    eventStartsAt: z.string(),
    eventEndsAt: z.string(),
    eventDescription: z.string(),
    latitude: z.string(),
    longitude: z.string(),
    locationLabel: z.string(),
  })
  .superRefine((values, context) => {
    if (values.type === "url" && !isValidUrl(values.url)) {
      context.addIssue({
        code: "custom",
        path: ["url"],
        message: "Enter a valid URL.",
      });
    }

    if (values.type === "text" && !isFilled(values.text)) {
      context.addIssue({
        code: "custom",
        path: ["text"],
        message: "Text cannot be empty.",
      });
    }

    if (values.type === "email" && !isValidEmail(values.email)) {
      context.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter a valid email address.",
      });
    }

    if (values.type === "phone" && !isFilled(values.phone)) {
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Phone number cannot be empty.",
      });
    }

    if (values.type === "sms" && !isFilled(values.smsPhone)) {
      context.addIssue({
        code: "custom",
        path: ["smsPhone"],
        message: "SMS number cannot be empty.",
      });
    }

    if (values.type === "whatsapp" && !isFilled(values.whatsappPhone)) {
      context.addIssue({
        code: "custom",
        path: ["whatsappPhone"],
        message: "WhatsApp number cannot be empty.",
      });
    }

    if (values.type === "wifi" && !isFilled(values.ssid)) {
      context.addIssue({
        code: "custom",
        path: ["ssid"],
        message: "Network name cannot be empty.",
      });
    }

    if (values.type === "vcard" && !isFilled(`${values.firstName}${values.lastName}`)) {
      context.addIssue({
        code: "custom",
        path: ["firstName"],
        message: "Add a first or last name.",
      });
    }

    if (values.type === "event") {
      if (!isFilled(values.eventTitle)) {
        context.addIssue({
          code: "custom",
          path: ["eventTitle"],
          message: "Event title cannot be empty.",
        });
      }

      if (!isFilled(values.eventStartsAt) || !isFilled(values.eventEndsAt)) {
        context.addIssue({
          code: "custom",
          path: ["eventStartsAt"],
          message: "Start and end date are required.",
        });
      }
    }

    if (values.type === "location") {
      const latitude = Number(values.latitude);
      const longitude = Number(values.longitude);
      const validLatitude = Number.isFinite(latitude) && latitude >= -90 && latitude <= 90;
      const validLongitude =
        Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;

      if (!validLatitude) {
        context.addIssue({
          code: "custom",
          path: ["latitude"],
          message: "Latitude must be between -90 and 90.",
        });
      }

      if (!validLongitude) {
        context.addIssue({
          code: "custom",
          path: ["longitude"],
          message: "Longitude must be between -180 and 180.",
        });
      }
    }
  });
