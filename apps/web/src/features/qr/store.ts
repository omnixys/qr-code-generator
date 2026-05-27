import { create } from "zustand";
import { defaultDesign, defaultFormValues } from "./defaults";
import type { ExportFormat, QRFormValues, QrDesign, QrType } from "./types";

interface QrStudioState {
  formValues: QRFormValues;
  design: QrDesign;
  exportFormat: ExportFormat;
  setFormValues: (values: QRFormValues) => void;
  setType: (type: QrType) => void;
  updateDesign: (patch: Partial<QrDesign>) => void;
  setLogo: (logo: string | null) => void;
  setExportFormat: (format: ExportFormat) => void;
  resetDesign: () => void;
}

export const useQrStudioStore = create<QrStudioState>((set) => ({
  formValues: defaultFormValues,
  design: defaultDesign,
  exportFormat: "png",
  setFormValues: (values) => set({ formValues: values }),
  setType: (type) =>
    set((state) => ({
      formValues: {
        ...state.formValues,
        type,
      },
    })),
  updateDesign: (patch) =>
    set((state) => ({
      design: {
        ...state.design,
        ...patch,
      },
    })),
  setLogo: (logo) =>
    set((state) => ({
      design: {
        ...state.design,
        logo,
      },
    })),
  setExportFormat: (format) => set({ exportFormat: format }),
  resetDesign: () => set({ design: defaultDesign }),
}));
