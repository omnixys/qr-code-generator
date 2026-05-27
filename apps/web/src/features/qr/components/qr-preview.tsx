"use client";

import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import FileDownloadDoneRoundedIcon from "@mui/icons-material/FileDownloadDoneRounded";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { emitCinematicBurst } from "../cinematic-events";
import { buildQrPayload, createDownloadName } from "../qr-data";
import { useQrStudioStore } from "../store";
import type { ExportFormat } from "../types";
import { exportFormats } from "../types";

type QrGradientType = "linear" | "radial";

interface QrStylingOptions {
  width: number;
  height: number;
  type: "svg";
  data: string;
  margin: number;
  qrOptions: {
    errorCorrectionLevel: "H";
  };
  dotsOptions: {
    type: string;
    color?: string;
    gradient?: {
      type: QrGradientType;
      rotation: number;
      colorStops: Array<{
        offset: number;
        color: string;
      }>;
    };
  };
  backgroundOptions: {
    color: string;
  };
  cornersSquareOptions: {
    type: string;
    color: string;
  };
  cornersDotOptions: {
    type: string;
    color: string;
  };
  image?: string;
  imageOptions?: {
    imageSize: number;
    margin: number;
    crossOrigin: "anonymous";
    hideBackgroundDots: boolean;
  };
}

interface QrStylingInstance {
  append: (element: HTMLElement) => void;
  update: (options: QrStylingOptions) => void;
  download: (options: { name: string; extension: ExportFormat }) => void;
}

type QrStylingConstructor = new (options: QrStylingOptions) => QrStylingInstance;

const PREVIEW_SIZE = 420;
const EXPORT_SIZE = 2048;
const PREVIEW_MARGIN_MAX = 16;
const MAX_LOGO_SIZE = 0.32;

const MotionPaper = motion.create(Paper);

export function QrPreview() {
  const formValues = useQrStudioStore((state) => state.formValues);
  const design = useQrStudioStore((state) => state.design);
  const exportFormat = useQrStudioStore((state) => state.exportFormat);
  const setExportFormat = useQrStudioStore((state) => state.setExportFormat);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<QrStylingInstance | null>(null);
  const [ready, setReady] = useState(false);
  const payload = useMemo(() => buildQrPayload(formValues), [formValues]);
  const downloadName = useMemo(() => createDownloadName(formValues), [formValues]);
  const exportLabel = exportFormat.toUpperCase();

  const options = useMemo<QrStylingOptions>(() => {
    const dotOptions = design.useGradient
      ? {
          type: design.dotStyle,
          gradient: {
            type: design.useMulticolor ? ("radial" as const) : ("linear" as const),
            rotation: 0.72,
            colorStops: [
              { offset: 0, color: design.gradientFrom },
              { offset: 0.54, color: design.foregroundColor },
              { offset: 1, color: design.gradientTo },
            ],
          },
        }
      : {
          type: design.dotStyle,
          color: design.foregroundColor,
        };

    const margin = Math.min(Math.max(design.margin ?? 0, 0), PREVIEW_MARGIN_MAX);
    const logoImageSize = Math.min(design.logoSize / 100, MAX_LOGO_SIZE);

    const baseOptions: QrStylingOptions = {
      width: PREVIEW_SIZE,
      height: PREVIEW_SIZE,
      type: "svg",
      data: payload || " ",
      margin,
      qrOptions: {
        errorCorrectionLevel: "H",
      },
      dotsOptions: dotOptions,
      backgroundOptions: {
        color: design.transparentBackground ? "transparent" : design.backgroundColor,
      },
      cornersSquareOptions: {
        type: design.cornerSquareStyle,
        color: design.useGradient ? design.gradientFrom : design.foregroundColor,
      },
      cornersDotOptions: {
        type: design.cornerDotStyle,
        color: design.useGradient ? design.gradientTo : design.foregroundColor,
      },
    };

    if (!design.logo) {
      return baseOptions;
    }

    return {
      ...baseOptions,
      image: design.logo,
      imageOptions: {
        imageSize: logoImageSize,
        margin: 10,
        crossOrigin: "anonymous",
        hideBackgroundDots: true,
      },
    };
  }, [design, payload]);

  useEffect(() => {
    let active = true;

    const renderQr = async () => {
      setReady(false);
      const module = await import("qr-code-styling");
      const QRCodeStyling = module.default as QrStylingConstructor;

      if (!active || !containerRef.current) {
        return;
      }

      containerRef.current.innerHTML = "";
      qrRef.current = new QRCodeStyling(options);
      qrRef.current.append(containerRef.current);

      setReady(true);
    };

    void renderQr();

    return () => {
      active = false;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
      qrRef.current = null;
    };
  }, [options]);

  const download = async () => {
    const module = await import("qr-code-styling");
    const QRCodeStyling = module.default as QrStylingConstructor;
    const exportOptions: QrStylingOptions = {
      ...options,
      width: EXPORT_SIZE,
      height: EXPORT_SIZE,
    };

    const exportQr = new QRCodeStyling(exportOptions);
    exportQr.download({
      name: downloadName,
      extension: exportFormat,
    });
  };

  return (
    <MotionPaper
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      elevation={0}
      sx={{
        border: "1px solid rgba(8,9,11,0.08)",
        borderRadius: "28px",
        p: { xs: 2, sm: 2.5 },
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.8), rgba(255,255,255,0.52))",
        boxShadow: "0 32px 110px rgba(8, 9, 11, 0.12)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        width: "100%",
        maxHeight: { lg: "calc(100svh - 120px)" },
        overflowX: "hidden",
        overflowY: { xs: "hidden", lg: "auto" },
        scrollbarWidth: "thin",
        scrollbarColor: "rgba(45, 109, 255, 0.28) transparent",
        "&::-webkit-scrollbar": {
          width: 8,
        },
        "&::-webkit-scrollbar-thumb": {
          borderRadius: 999,
          backgroundColor: "rgba(45, 109, 255, 0.22)",
        },
      }}
    >
      <Stack spacing={2.2}>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Stack spacing={0.3}>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
              Live Preview
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 760 }}>
              Retina export
            </Typography>
          </Stack>
          <Chip
            icon={<FileDownloadDoneRoundedIcon />}
            label={ready ? "Ready" : "Rendering"}
            color={ready ? "primary" : "default"}
            variant={ready ? "filled" : "outlined"}
          />
        </Stack>

        <Box
          sx={{
            borderRadius: "24px",
            border: "1px solid rgba(8,9,11,0.08)",
            overflow: "hidden",
            background: design.transparentBackground
              ? "linear-gradient(45deg, #e2e5eb 25%, transparent 25%), linear-gradient(-45deg, #e2e5eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e5eb 75%), linear-gradient(-45deg, transparent 75%, #e2e5eb 75%)"
              : `linear-gradient(145deg, ${design.backgroundColor}, #f6f7f9)`,
            backgroundSize: design.transparentBackground
              ? "24px 24px, 24px 24px, 24px 24px, 24px 24px"
              : "auto",
            backgroundPosition: design.transparentBackground
              ? "0 0, 0 12px, 12px -12px, -12px 0"
              : "initial",
            p: { xs: 2, sm: 3 },
          }}
        >
          <Box
            component={motion.div}
            initial={{ opacity: 0.84, filter: "blur(8px)", scale: 0.985 }}
            animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            sx={{
              mx: "auto",
              width: "min(100%, 420px)",
              maxWidth: "100%",
              aspectRatio: "1 / 1",
              display: "grid",
              placeItems: "center",
              position: "relative",
              overflow: "hidden",
              borderRadius: "22px",
              "& > div": {
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                maxHeight: "100%",
                overflow: "hidden",
                display: "grid",
                placeItems: "center",
              },
              "& > div > svg, & > div > canvas": {
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                maxHeight: "100%",
                display: "block",
                transformOrigin: "center",
                borderRadius: "22px",
              },
            }}
          >
            <Box
              ref={containerRef}
              aria-label="Generated QR code preview"
              role="img"
              sx={{
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                maxHeight: "100%",
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
              }}
            />
          </Box>
        </Box>

        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          <Chip label={`${PREVIEW_SIZE} x ${PREVIEW_SIZE} px preview`} variant="outlined" />
          <Chip label={`${EXPORT_SIZE} x ${EXPORT_SIZE} px export`} variant="outlined" />
          <Chip
            label={design.transparentBackground ? "Transparent background" : "Solid background"}
            variant="outlined"
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2}>
          <FormControl fullWidth size="small">
            <InputLabel id="export-format-label">Format</InputLabel>
            <Select
              labelId="export-format-label"
              label="Format"
              value={exportFormat}
              onChange={(event) => setExportFormat(event.target.value as ExportFormat)}
            >
              {exportFormats.map((format) => (
                <MenuItem key={format} value={format}>
                  {format.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            size="large"
            variant="contained"
            startIcon={<DownloadRoundedIcon />}
            onClick={(event) => {
              emitCinematicBurst(event.nativeEvent, 1.08);
              void download();
            }}
            disabled={!ready}
            sx={{
              position: "relative",
              overflow: "hidden",
              px: 3,
              minWidth: { sm: 170 },
              "&::after": {
                content: '""',
                position: "absolute",
                inset: "-60%",
                background: "radial-gradient(circle, rgba(126,231,255,0.3), transparent 46%)",
                opacity: 0,
                transition: "opacity 0.3s ease",
              },
              "&:hover::after": {
                opacity: 1,
              },
            }}
          >
            Download
          </Button>
        </Stack>
      </Stack>
    </MotionPaper>
  );
}
