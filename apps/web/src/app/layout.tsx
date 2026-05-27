import type { Metadata, Viewport } from "next";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { Providers } from "../components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auric QR Platform",
  description: "Premium dynamic QR platform for branded campaigns, analytics, teams, and developer automation.",
  applicationName: "Auric QR",
  appleWebApp: {
    capable: true,
    title: "Auric QR",
    statusBarStyle: "black-translucent",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0c0c10",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const messages = await getMessages();

  return (
    <html lang="en">
      <body>
        <Providers messages={messages}>{children}</Providers>
      </body>
    </html>
  );
}
