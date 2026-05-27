"use client";

import AutoFixHighRoundedIcon from "@mui/icons-material/AutoFixHighRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { ColorControl } from "./color-control";
import { designPresets } from "../design-presets";
import { useQrStudioStore } from "../store";
import type { CornerDotStyle, CornerSquareStyle, DotStyle } from "../types";
import { cornerDotStyles, cornerSquareStyles, dotStyles } from "../types";

function Section({
  title,
  children,
}: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <Stack spacing={1.6}>
      <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

function StyleToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <Stack spacing={1}>
      <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 650 }}>
        {label}
      </Typography>
      <ToggleButtonGroup
        exclusive
        value={value}
        onChange={(_event, nextValue: T | null) => {
          if (nextValue) {
            onChange(nextValue);
          }
        }}
        aria-label={label}
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          "& .MuiToggleButtonGroup-grouped": {
            border: "1px solid",
            borderColor: "divider",
            px: 1.5,
          },
        }}
      >
        {options.map((option) => (
          <ToggleButton key={option} value={option} aria-label={option}>
            {option}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );
}

export function DesignControls() {
  const design = useQrStudioStore((state) => state.design);
  const updateDesign = useQrStudioStore((state) => state.updateDesign);
  const setLogo = useQrStudioStore((state) => state.setLogo);
  const resetDesign = useQrStudioStore((state) => state.resetDesign);
  const { data: presets = designPresets } = useQuery({
    queryKey: ["design-presets"],
    queryFn: async () => designPresets,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
      }
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <Stack spacing={3}>
      <Section title="Presets">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: 1.25,
          }}
        >
          {presets.map((preset) => (
            <Button
              key={preset.name}
              variant="outlined"
              onClick={() => updateDesign(preset.patch)}
              startIcon={<AutoFixHighRoundedIcon />}
              sx={{
                justifyContent: "flex-start",
                alignItems: "flex-start",
                minHeight: 86,
                borderRadius: "16px",
                px: 1.5,
                py: 1.3,
                textAlign: "left",
                color: "text.primary",
                borderColor: "divider",
              }}
            >
              <Stack spacing={0.2}>
                <Typography sx={{ fontSize: 14, fontWeight: 760 }}>
                  {preset.name}
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                  {preset.description}
                </Typography>
              </Stack>
            </Button>
          ))}
        </Box>
      </Section>

      <Divider />

      <Section title="Colors">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          <ColorControl
            label="Foreground"
            value={design.foregroundColor}
            onChange={(foregroundColor) => updateDesign({ foregroundColor })}
          />
          <ColorControl
            label="Background"
            value={design.backgroundColor}
            disabled={design.transparentBackground}
            onChange={(backgroundColor) => updateDesign({ backgroundColor })}
          />
          <ColorControl
            label="Gradient from"
            value={design.gradientFrom}
            disabled={!design.useGradient}
            onChange={(gradientFrom) => updateDesign({ gradientFrom })}
          />
          <ColorControl
            label="Gradient to"
            value={design.gradientTo}
            disabled={!design.useGradient}
            onChange={(gradientTo) => updateDesign({ gradientTo })}
          />
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: 1.25,
          }}
        >
          <FormControlLabel
            control={
              <Switch
                checked={design.useGradient}
                onChange={(event) => updateDesign({ useGradient: event.target.checked })}
                slotProps={{ input: { "aria-label": "Gradient colors" } }}
              />
            }
            label="Gradient"
          />
          <FormControlLabel
            control={
              <Switch
                checked={design.useMulticolor}
                onChange={(event) => updateDesign({ useMulticolor: event.target.checked })}
                slotProps={{ input: { "aria-label": "Multi-color" } }}
              />
            }
            label="Multi-color"
          />
          <FormControlLabel
            control={
              <Switch
                checked={design.transparentBackground}
                onChange={(event) =>
                  updateDesign({ transparentBackground: event.target.checked })
                }
                slotProps={{ input: { "aria-label": "Transparent background" } }}
              />
            }
            label="Transparent"
          />
        </Box>
      </Section>

      <Divider />

      <Section title="Shape">
        <Stack spacing={2.2}>
          <StyleToggleGroup<DotStyle>
            label="Dots"
            value={design.dotStyle}
            options={dotStyles}
            onChange={(dotStyle) => updateDesign({ dotStyle })}
          />
          <StyleToggleGroup<CornerSquareStyle>
            label="Corner squares"
            value={design.cornerSquareStyle}
            options={cornerSquareStyles}
            onChange={(cornerSquareStyle) => updateDesign({ cornerSquareStyle })}
          />
          <StyleToggleGroup<CornerDotStyle>
            label="Corner dots"
            value={design.cornerDotStyle}
            options={cornerDotStyles}
            onChange={(cornerDotStyle) => updateDesign({ cornerDotStyle })}
          />
        </Stack>
      </Section>

      <Divider />

      <Section title="Logo">
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: "18px",
            borderColor: "divider",
            background: "rgba(255,255,255,0.62)",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ alignItems: "center" }}
          >
            <Box
              sx={{
                width: 76,
                height: 76,
                borderRadius: "18px",
                border: "1px solid",
                borderColor: "divider",
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
                background: "rgba(255,255,255,0.82)",
                flex: "0 0 auto",
              }}
            >
              {design.logo ? (
                <Box
                  component="img"
                  src={design.logo}
                  alt=""
                  sx={{ width: "100%", height: "100%", objectFit: "contain", p: 1 }}
                />
              ) : (
                <ImageRoundedIcon color="disabled" />
              )}
            </Box>
            <Stack spacing={1.25} sx={{ width: "100%" }}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                <Button component="label" variant="outlined" startIcon={<UploadFileRoundedIcon />}>
                  Upload
                  <input
                    hidden
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                  />
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DeleteOutlineRoundedIcon />}
                  disabled={!design.logo}
                  onClick={() => setLogo(null)}
                >
                  Remove
                </Button>
                <Tooltip title="Reset design">
                  <span>
                    <IconButton aria-label="Reset design" onClick={resetDesign}>
                      <RestartAltRoundedIcon />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
              <Stack spacing={0.5}>
                <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 650 }}>
                  Logo size
                </Typography>
                <Slider
                  min={12}
                  max={42}
                  value={design.logoSize}
                  onChange={(_event, value) =>
                    updateDesign({ logoSize: Array.isArray(value) ? value[0] : value })
                  }
                  valueLabelDisplay="auto"
                  aria-label="Logo size"
                />
              </Stack>
            </Stack>
          </Stack>
        </Paper>
      </Section>

      <Section title="Export density">
        <Stack spacing={0.5}>
          <Slider
            min={8}
            max={80}
            value={design.margin}
            onChange={(_event, value) =>
              updateDesign({ margin: Array.isArray(value) ? value[0] : value })
            }
            valueLabelDisplay="auto"
            aria-label="QR quiet zone"
          />
        </Stack>
      </Section>
    </Stack>
  );
}
