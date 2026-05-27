import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Auric QR Platform",
    short_name: "Auric QR",
    description: "Premium dynamic QR platform for branded campaigns and analytics.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0c0c10",
    theme_color: "#0c0c10",
    orientation: "portrait-primary",
    categories: ["business", "productivity", "design"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
