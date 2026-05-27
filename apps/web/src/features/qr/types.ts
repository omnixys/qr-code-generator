export const qrTypes = [
  { value: "url", label: "URL" },
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "sms", label: "SMS" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "wifi", label: "WiFi" },
  { value: "vcard", label: "vCard" },
  { value: "event", label: "Event" },
  { value: "location", label: "Location" },
] as const;

export const dotStyles = [
  "rounded",
  "dots",
  "classy",
  "classy-rounded",
  "square",
  "extra-rounded",
] as const;

export const cornerSquareStyles = ["extra-rounded", "square", "dot"] as const;
export const cornerDotStyles = ["dot", "square"] as const;
export const exportFormats = ["png", "svg", "jpeg", "webp"] as const;
export const wifiEncryptionTypes = ["WPA", "WEP", "nopass"] as const;

export type QrType = (typeof qrTypes)[number]["value"];
export type DotStyle = (typeof dotStyles)[number];
export type CornerSquareStyle = (typeof cornerSquareStyles)[number];
export type CornerDotStyle = (typeof cornerDotStyles)[number];
export type ExportFormat = (typeof exportFormats)[number];
export type WifiEncryption = (typeof wifiEncryptionTypes)[number];

export interface QRFormValues {
  type: QrType;
  url: string;
  text: string;
  email: string;
  emailSubject: string;
  emailBody: string;
  phone: string;
  smsPhone: string;
  smsMessage: string;
  whatsappPhone: string;
  whatsappMessage: string;
  ssid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
  firstName: string;
  lastName: string;
  organization: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  eventTitle: string;
  eventLocation: string;
  eventStartsAt: string;
  eventEndsAt: string;
  eventDescription: string;
  latitude: string;
  longitude: string;
  locationLabel: string;
}

export interface QrDesign {
  foregroundColor: string;
  backgroundColor: string;
  gradientFrom: string;
  gradientTo: string;
  useGradient: boolean;
  useMulticolor: boolean;
  transparentBackground: boolean;
  dotStyle: DotStyle;
  cornerSquareStyle: CornerSquareStyle;
  cornerDotStyle: CornerDotStyle;
  logo: string | null;
  logoSize: number;
  margin: number;
}
