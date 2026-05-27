import type { QrDesign } from "./types";

export interface DesignPreset {
  name: string;
  description: string;
  patch: Partial<QrDesign>;
}

export const designPresets: DesignPreset[] = [
  {
    name: "Obsidian",
    description: "Black, white, precise.",
    patch: {
      foregroundColor: "#08090b",
      backgroundColor: "#ffffff",
      gradientFrom: "#08090b",
      gradientTo: "#2d6dff",
      useGradient: true,
      useMulticolor: false,
      transparentBackground: false,
      dotStyle: "extra-rounded",
      cornerSquareStyle: "extra-rounded",
      cornerDotStyle: "dot",
    },
  },
  {
    name: "Chrome",
    description: "Soft silver contrast.",
    patch: {
      foregroundColor: "#1a1d23",
      backgroundColor: "#f8f9fb",
      gradientFrom: "#111318",
      gradientTo: "#aeb7c8",
      useGradient: true,
      useMulticolor: false,
      transparentBackground: false,
      dotStyle: "rounded",
      cornerSquareStyle: "extra-rounded",
      cornerDotStyle: "square",
    },
  },
  {
    name: "Signal",
    description: "Premium blue accent.",
    patch: {
      foregroundColor: "#10213f",
      backgroundColor: "#ffffff",
      gradientFrom: "#0a0d12",
      gradientTo: "#2d6dff",
      useGradient: true,
      useMulticolor: true,
      transparentBackground: false,
      dotStyle: "classy-rounded",
      cornerSquareStyle: "dot",
      cornerDotStyle: "dot",
    },
  },
];
