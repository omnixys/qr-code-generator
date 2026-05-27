import type { QRFormValues, QrDesign } from "./types";

const now = new Date();
const startsAt = new Date(now.getTime() + 1000 * 60 * 60 * 24);
const endsAt = new Date(startsAt.getTime() + 1000 * 60 * 60);

const toDateTimeLocal = (date: Date) => date.toISOString().slice(0, 16);

export const defaultFormValues: QRFormValues = {
  type: "url",
  url: "https://omnixys.com",
  text: "Beautiful QR codes, instantly.",
  email: "hello@omnixys.com",
  emailSubject: "QR Studio",
  emailBody: "Hello from QR Studio.",
  phone: "+491701234567",
  smsPhone: "+491701234567",
  smsMessage: "Hello from QR Studio.",
  whatsappPhone: "+491701234567",
  whatsappMessage: "Beautiful QR codes, instantly.",
  ssid: "Studio WiFi",
  wifiPassword: "minimal-luxury",
  wifiEncryption: "WPA",
  wifiHidden: false,
  firstName: "Ada",
  lastName: "Lovelace",
  organization: "QR Studio",
  vcardPhone: "+491701234567",
  vcardEmail: "ada@example.com",
  vcardWebsite: "https://example.com",
  eventTitle: "Design Review",
  eventLocation: "Studio",
  eventStartsAt: toDateTimeLocal(startsAt),
  eventEndsAt: toDateTimeLocal(endsAt),
  eventDescription: "A focused QR design session.",
  latitude: "52.520008",
  longitude: "13.404954",
  locationLabel: "Berlin Studio",
};

export const defaultDesign: QrDesign = {
  foregroundColor: "#090a0d",
  backgroundColor: "#ffffff",
  gradientFrom: "#08090b",
  gradientTo: "#2d6dff",
  useGradient: true,
  useMulticolor: false,
  transparentBackground: false,
  dotStyle: "extra-rounded",
  cornerSquareStyle: "extra-rounded",
  cornerDotStyle: "dot",
  logo: null,
  logoSize: 26,
  margin: 32,
};
