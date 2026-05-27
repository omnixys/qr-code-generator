import type { Metadata } from "next";

export const legalMetadata = {
  impressum: {
    title: "Impressum | QR Studio",
    description: "Legal notice for QR Studio.",
  },
  datenschutz: {
    title: "Datenschutzerklaerung | QR Studio",
    description: "Privacy information for QR Studio in German.",
  },
  terms: {
    title: "Terms | QR Studio",
    description: "Simple terms for the QR Studio web app.",
  },
  privacy: {
    title: "Privacy Policy | QR Studio",
    description: "Privacy policy for QR Studio.",
  },
} satisfies Record<string, Metadata>;

export const impressumSections = [
  {
    title: "Provider",
    body: [
      "QR Studio is provided as a local-first browser application. Replace this placeholder with the responsible company name, postal address, email address, phone number, VAT ID and any required register information before public launch.",
    ],
  },
  {
    title: "Contact",
    body: [
      "Email: hello@example.com. This placeholder address must be replaced with the real contact address for production.",
    ],
  },
  {
    title: "Content responsibility",
    body: [
      "The provider is responsible for its own content under applicable law. External links are checked when added, but continuous monitoring is not performed without concrete indications of unlawful content.",
    ],
  },
];

export const datenschutzSections = [
  {
    title: "Kurzfassung",
    body: [
      "QR Studio nutzt keine Analytics, kein Tracking, keine Werbe-Cookies und keine Nutzerprofile. QR-Codes werden direkt im Browser erzeugt.",
    ],
  },
  {
    title: "Verarbeitete Daten",
    body: [
      "Die eingegebenen QR-Inhalte, Farben, Designs und hochgeladenen Logos bleiben lokal im Browser und werden nicht an einen eigenen Backend-Dienst uebertragen.",
      "Beim Herunterladen wird die Datei lokal im Browser erzeugt.",
    ],
  },
  {
    title: "Server-Logs",
    body: [
      "Beim Abruf der Website koennen technisch notwendige Server-Logdaten durch den Hosting-Anbieter entstehen, etwa IP-Adresse, Zeitpunkt, User-Agent und angeforderte Datei.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "Diese V1 verwendet kein Tracking-Cookie und kein Consent-Management-System.",
    ],
  },
];

export const termsSections = [
  {
    title: "Scope",
    body: [
      "QR Studio is a browser-based tool for creating static QR codes. It does not provide dynamic QR redirects, scan analytics, account storage, billing or cloud history.",
    ],
  },
  {
    title: "User content",
    body: [
      "Users are responsible for the content encoded into QR codes and for checking that the generated QR code works before publication or print production.",
    ],
  },
  {
    title: "Availability",
    body: [
      "The app is provided as a lightweight V1 and may change over time. No specific uptime, scan tracking or dynamic redirect service is included.",
    ],
  },
];

export const privacySections = [
  {
    title: "No tracking",
    body: [
      "QR Studio does not use analytics, advertising pixels, fingerprinting, scan tracking or third-party profiling in this V1.",
    ],
  },
  {
    title: "Local QR generation",
    body: [
      "QR content, design settings and uploaded logos are processed in the browser to render and export the QR code.",
    ],
  },
  {
    title: "Hosting logs",
    body: [
      "A production host may process basic technical logs to deliver the website and keep it secure. Configure the final hosting provider details before launch.",
    ],
  },
  {
    title: "Contact",
    body: [
      "Replace hello@example.com with the real privacy contact address before publishing the app.",
    ],
  },
];
