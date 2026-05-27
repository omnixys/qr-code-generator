import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "QR Studio | Beautiful QR codes, instantly.",
  description:
    "A modern browser-based QR code studio for creating polished, customized QR codes without tracking or backend complexity.",
  applicationName: "QR Studio",
  metadataBase: new URL("https://qr-studio.local"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f6f7f9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
