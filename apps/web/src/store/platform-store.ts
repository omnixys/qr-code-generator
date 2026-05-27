"use client";

import {
  applyAiDesignPrompt,
  buildDynamicRules,
  defaultDesignerState,
  type CampaignSummary,
  type QrDesignerState,
  type QrPayloadInput,
  type QrType,
} from "@qr/utils";
import { create } from "zustand";

type PlatformMode = "home" | "studio";

type ConsentState = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  updatedAt: string | null;
};

type PlatformState = {
  mode: PlatformMode;
  qrType: QrType;
  payload: QrPayloadInput;
  designer: QrDesignerState;
  consent: ConsentState;
  liveScans: number;
  commandPaletteOpen: boolean;
  campaigns: CampaignSummary[];
  setMode: (mode: PlatformMode) => void;
  setQrType: (qrType: QrType) => void;
  setPayload: (payload: Partial<QrPayloadInput>) => void;
  setDesigner: (designer: Partial<QrDesignerState>) => void;
  applyPrompt: (prompt: string) => void;
  setConsent: (consent: Partial<Omit<ConsentState, "essential" | "updatedAt">>) => void;
  incrementLiveScans: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
};

export const usePlatformStore = create<PlatformState>((set) => ({
  mode: "home",
  qrType: "url",
  payload: {
    type: "url",
    title: "Auric Launch Experience",
    destination: "https://auric.example/campaign/launch",
    metadata: {},
  },
  designer: defaultDesignerState,
  consent: {
    essential: true,
    analytics: false,
    marketing: false,
    preferences: true,
    updatedAt: null,
  },
  liveScans: 18420,
  commandPaletteOpen: false,
  campaigns: [
    {
      id: "cmp_01",
      name: "Maison Noire Wedding",
      category: "wedding",
      scans: 48218,
      uniqueScans: 39110,
      conversionRate: 18.4,
      status: "live",
    },
    {
      id: "cmp_02",
      name: "Nord Menu System",
      category: "restaurant",
      scans: 88324,
      uniqueScans: 71200,
      conversionRate: 26.8,
      status: "live",
    },
    {
      id: "cmp_03",
      name: "Founders Summit",
      category: "conference",
      scans: 37120,
      uniqueScans: 28640,
      conversionRate: 13.6,
      status: "scheduled",
    },
  ],
  setMode: (mode) => set({ mode }),
  setQrType: (qrType) =>
    set((state) => ({
      qrType,
      payload: {
        ...state.payload,
        type: qrType,
      },
    })),
  setPayload: (payload) =>
    set((state) => ({
      payload: {
        ...state.payload,
        ...payload,
      },
    })),
  setDesigner: (designer) =>
    set((state) => ({
      designer: {
        ...state.designer,
        ...designer,
      },
    })),
  applyPrompt: (prompt) =>
    set((state) => ({
      designer: {
        ...state.designer,
        ...applyAiDesignPrompt(prompt),
      },
    })),
  setConsent: (consent) =>
    set((state) => ({
      consent: {
        ...state.consent,
        ...consent,
        updatedAt: new Date().toISOString(),
      },
    })),
  incrementLiveScans: () =>
    set((state) => ({
      liveScans: state.liveScans + Math.floor(Math.random() * 8) + 1,
    })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
}));

export const dynamicRules = buildDynamicRules();
