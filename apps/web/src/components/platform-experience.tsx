"use client";

import {
  Box,
  Button,
  Checkbox,
  Chip,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Slider,
  Stack as MuiStack,
  Switch,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { auricTokens, glassSurface, lightGlassSurface } from "@qr/theme";
import {
  buildQrPayload,
  qrTypeLabels,
  qrTypeValues,
  scoreQrHealth,
  type QrDesignerState,
  type QrPayloadInput,
} from "@qr/utils";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { z } from "zod";
import { dynamicRules, usePlatformStore } from "../store/platform-store";
import { FloatingNav } from "./floating-nav";
import { HealthScoreBadge } from "./health-score-badge";
import { CommandIcon, ExportIcon, GridIcon, PulseIcon, ShieldIcon, SparkIcon } from "./icons";
import { exportQrAsset, type ExportFormat } from "../features/qr/exporters";

type PlatformExperienceProps = {
  initialMode?: "home" | "studio";
};

const Stack = MuiStack as unknown as (props: Record<string, unknown>) => ReactElement;

const payloadFormSchema = z.object({
  title: z.string().min(2).max(120),
  destination: z.string().min(1).max(4096),
});

const scanTimeline = [
  { label: "Mon", scans: 12800, unique: 9300, conversions: 1280 },
  { label: "Tue", scans: 15420, unique: 11200, conversions: 1710 },
  { label: "Wed", scans: 18840, unique: 14300, conversions: 2260 },
  { label: "Thu", scans: 23210, unique: 17480, conversions: 3010 },
  { label: "Fri", scans: 31900, unique: 24100, conversions: 4160 },
  { label: "Sat", scans: 38220, unique: 28940, conversions: 5080 },
  { label: "Sun", scans: 34480, unique: 26190, conversions: 4820 },
];

const countryData = [
  { label: "US", scans: 42 },
  { label: "DE", scans: 27 },
  { label: "UK", scans: 18 },
  { label: "JP", scans: 8 },
  { label: "BR", scans: 5 },
];

const deviceData = [
  { name: "iOS", value: 46, color: "#c8a45d" },
  { name: "Android", value: 31, color: "#0fae96" },
  { name: "Desktop", value: 17, color: "#4568dc" },
  { name: "Tablet", value: 6, color: "#d65076" },
];

const palettePresets = [
  { name: "Noire Gold", foreground: "#101014", background: "#fff8e7", accent: "#c8a45d" },
  { name: "Jade Signal", foreground: "#10211f", background: "#effbf6", accent: "#0fae96" },
  { name: "Cobalt Print", foreground: "#111827", background: "#f6f7fb", accent: "#4568dc" },
  { name: "Rose Editorial", foreground: "#24141b", background: "#fff4f5", accent: "#d65076" },
];

const templateCards = [
  { title: "Black tie wedding", category: "Save-the-date", price: "$49", accent: "#c8a45d" },
  { title: "Chef's menu placard", category: "Restaurant", price: "$29", accent: "#b66a3c" },
  { title: "Launch wall poster", category: "Marketing", price: "$69", accent: "#4568dc" },
  { title: "VIP wallet pass", category: "Loyalty", price: "$39", accent: "#0fae96" },
];

const apiEvents = ["qr.created", "qr.updated", "qr.deleted", "qr.scanned", "qr.expired", "qr.limitReached"];

export function PlatformExperience({ initialMode = "home" }: PlatformExperienceProps) {
  const setMode = usePlatformStore((state) => state.setMode);
  const setCommandPaletteOpen = usePlatformStore((state) => state.setCommandPaletteOpen);
  const commandPaletteOpen = usePlatformStore((state) => state.commandPaletteOpen);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, setMode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandPaletteOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCommandPaletteOpen]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#0c0c10" }}>
      <FloatingNav onCommand={() => setCommandPaletteOpen(true)} />
      <HeroSection />
      <StudioSection />
      <AnalyticsSection />
      <CampaignSection />
      <EnterpriseSection />
      <DeveloperSection />
      <MarketplaceSection />
      <LegalConsentSection />
      <CommandPalette open={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />
      <CookieConsent />
    </Box>
  );
}

function HeroSection() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 0.25], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.22], [1, 0.35]);
  const liveScans = usePlatformStore((state) => state.liveScans);
  const incrementLiveScans = usePlatformStore((state) => state.incrementLiveScans);

  useEffect(() => {
    const interval = window.setInterval(incrementLiveScans, 2600);
    return () => window.clearInterval(interval);
  }, [incrementLiveScans]);

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        minHeight: { xs: 760, md: 900 },
        overflow: "hidden",
        color: "#fffdfa",
        bgcolor: "#0c0c10",
      }}
    >
      <HeroVisual />
      <motion.div style={{ y, opacity }}>
        <Container
          maxWidth="xl"
          sx={{
            position: "relative",
            zIndex: 2,
            pt: { xs: 16, md: 19 },
            pb: { xs: 8, md: 14 },
          }}
        >
          <Stack spacing={{ xs: 5, md: 7 }}>
            <Stack spacing={2.5} sx={{ maxWidth: 980 }}>
              <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip icon={<SparkIcon />} label="Dynamic QR operating system" />
                <Chip label="Web, PWA, iOS, Android" />
                <Chip label="Realtime analytics" />
              </Stack>
              <Typography variant="h1" sx={{ maxWidth: 1100 }}>
                Auric
              </Typography>
              <Typography
                variant="h3"
                component="p"
                sx={{
                  maxWidth: 940,
                  color: "rgba(255,253,250,0.78)",
                  fontWeight: 520,
                }}
              >
                A premium QR platform for branded campaigns, dynamic redirects, print-ready assets,
                collaborative teams, and scan intelligence.
              </Typography>
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
              <Button href="#studio" variant="contained" size="large" startIcon={<GridIcon />}>
                Launch Studio
              </Button>
              <Button href="#analytics" variant="outlined" size="large" startIcon={<PulseIcon />}>
                View Analytics
              </Button>
            </Stack>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1.5}
              sx={{ width: "min(100%, 980px)" }}
            >
              {[
                ["Live scans", liveScans.toLocaleString()],
                ["QR health", "98/100"],
                ["Edge redirects", "21 ms"],
                ["Workspaces", "12"],
              ].map(([label, value]) => (
                <MetricPill key={label} label={label} value={value} />
              ))}
            </Stack>
          </Stack>
        </Container>
      </motion.div>
      <Box
        sx={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 180,
          background: "linear-gradient(180deg, transparent 0%, #171216 60%, #f7f2e8 100%)",
          zIndex: 2,
        }}
      />
    </Box>
  );
}

function HeroVisual() {
  const cells = useMemo(
    () =>
      Array.from({ length: 176 }, (_, index) => ({
        id: index,
        active: [0, 3, 5, 9, 11, 16, 18, 22, 29, 33, 37, 41, 48, 51, 56, 62, 70, 77, 83, 89, 95, 101, 106, 113, 119, 127, 134, 139, 146, 151, 157, 162, 169, 173].includes(index),
        delay: (index % 17) * 0.05,
      })),
    [],
  );

  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 74% 18%, rgba(200,164,93,0.22), transparent 28rem), radial-gradient(circle at 15% 60%, rgba(69,104,220,0.18), transparent 24rem), radial-gradient(circle at 82% 72%, rgba(15,174,150,0.18), transparent 22rem)",
      }}
    >
      <Box
        component={motion.div}
        animate={{ rotate: [0, 0.8, 0], scale: [1, 1.015, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        sx={{
          position: "absolute",
          right: { xs: "-22rem", md: "-5rem" },
          top: { xs: 120, md: 130 },
          width: { xs: 560, md: 760 },
          aspectRatio: "1 / 1",
          display: "grid",
          gridTemplateColumns: "repeat(16, 1fr)",
          gap: { xs: 1, md: 1.2 },
          opacity: 0.78,
          transform: "rotate(-8deg)",
        }}
      >
        {cells.map((cell) => (
          <Box
            key={cell.id}
            component={motion.div}
            initial={{ opacity: 0.1 }}
            animate={{ opacity: cell.active ? [0.36, 1, 0.5] : [0.08, 0.16, 0.08] }}
            transition={{ duration: cell.active ? 4.5 : 7, repeat: Infinity, delay: cell.delay }}
            sx={{
              borderRadius: cell.active ? "28%" : "42%",
              background: cell.active
                ? "linear-gradient(135deg, #fffaf1 0%, #c8a45d 45%, #0fae96 100%)"
                : "rgba(255,253,250,0.08)",
              boxShadow: cell.active ? "0 0 34px rgba(200,164,93,0.34)" : "none",
            }}
          />
        ))}
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(12,12,16,0.92) 0%, rgba(12,12,16,0.64) 42%, rgba(12,12,16,0.28) 100%)",
        }}
      />
    </Box>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        borderRadius: 2,
        p: 2,
        ...glassSurface,
      }}
    >
      <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.62)" }}>
        {label}
      </Typography>
      <Typography variant="h4">{value}</Typography>
    </Box>
  );
}

function StudioSection() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const qrType = usePlatformStore((state) => state.qrType);
  const payload = usePlatformStore((state) => state.payload);
  const designer = usePlatformStore((state) => state.designer);
  const setQrType = usePlatformStore((state) => state.setQrType);
  const setPayload = usePlatformStore((state) => state.setPayload);
  const setDesigner = usePlatformStore((state) => state.setDesigner);
  const applyPrompt = usePlatformStore((state) => state.applyPrompt);
  const [activePanel, setActivePanel] = useState(0);
  const [prompt, setPrompt] = useState("Create a luxury black and gold wedding QR");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const qrPayload = useMemo(() => buildQrPayload(payload), [payload]);
  const health = useMemo(() => scoreQrHealth(designer, qrPayload.length), [designer, qrPayload.length]);
  const form = useForm<z.infer<typeof payloadFormSchema>>({
    defaultValues: {
      title: payload.title,
      destination: payload.destination,
    },
  });

  useEffect(() => {
    form.reset({
      title: payload.title,
      destination: payload.destination,
    });
  }, [form, payload.destination, payload.title]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    QRCode.toCanvas(canvas, qrPayload, {
      errorCorrectionLevel: designer.errorCorrection,
      margin: 2,
      width: 560,
      color: {
        dark: designer.foreground,
        light: designer.transparent ? "#00000000" : designer.background,
      },
    }).catch(() => undefined);
  }, [designer, qrPayload]);

  const submitPayload = (values: z.infer<typeof payloadFormSchema>) => {
    const parsed = payloadFormSchema.safeParse(values);
    if (parsed.success) {
      setPayload(parsed.data);
    }
  };

  const exportAsset = (format: ExportFormat) => {
    if (!canvasRef.current) {
      return;
    }

    void exportQrAsset(canvasRef.current, {
      payload: qrPayload,
      foreground: designer.foreground,
      background: designer.background,
      transparent: designer.transparent,
      errorCorrection: designer.errorCorrection,
    }, format);
  };

  return (
    <Box
      id="studio"
      component="section"
      sx={{
        bgcolor: "#f7f2e8",
        color: "#17171f",
        pt: { xs: 8, md: 12 },
        pb: { xs: 9, md: 14 },
      }}
    >
      <Container maxWidth="xl">
        <Stack spacing={5}>
          <SectionHeading
            eyebrow="Studio"
            title="A designer-grade QR command center."
            body="Design, validate, automate, export, and publish dynamic QR experiences from one focused workspace."
            light
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "minmax(300px, 0.82fr) minmax(360px, 1.08fr) minmax(300px, 0.82fr)" },
              gap: 2,
              alignItems: "stretch",
            }}
          >
            <Surface light sx={{ p: 2.25 }}>
              <Tabs
                value={activePanel}
                onChange={(_, value: number) => setActivePanel(value)}
                variant="scrollable"
                sx={{ mb: 2 }}
              >
                <Tab label="Content" />
                <Tab label="AI" />
                <Tab label="Rules" />
              </Tabs>
              {activePanel === 0 && (
                <Stack component="form" onSubmit={form.handleSubmit(submitPayload)} spacing={2}>
                  <Typography variant="h4">QR content</Typography>
                  <Select
                    size="small"
                    value={qrType}
                    onChange={(event) => setQrType(event.target.value as typeof qrType)}
                    sx={{ bgcolor: "rgba(255,255,255,0.58)" }}
                  >
                    {qrTypeValues.map((type) => (
                      <MenuItem key={type} value={type}>
                        {qrTypeLabels[type]}
                      </MenuItem>
                    ))}
                  </Select>
                  <Controller
                    name="title"
                    control={form.control}
                    render={({ field }) => <TextField {...field} label="Title" size="small" />}
                  />
                  <Controller
                    name="destination"
                    control={form.control}
                    render={({ field }) => (
                      <TextField {...field} label="Destination" size="small" multiline minRows={3} />
                    )}
                  />
                  <Button type="submit" variant="contained" startIcon={<SparkIcon />}>
                    Update QR
                  </Button>
                </Stack>
              )}
              {activePanel === 1 && (
                <Stack spacing={2}>
                  <Typography variant="h4">AI designer</Typography>
                  <TextField
                    label="Prompt"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    multiline
                    minRows={4}
                  />
                  <Button variant="contained" startIcon={<SparkIcon />} onClick={() => applyPrompt(prompt)}>
                    Generate Style
                  </Button>
                  <Stack spacing={1}>
                    {["Readability scan", "Adaptive contrast", "Brand fit", "Print risk"].map((item, index) => (
                      <Stack key={item} direction="row" alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            bgcolor: [auricTokens.color.gold, auricTokens.color.jade, auricTokens.color.cobalt, auricTokens.color.rose][index],
                          }}
                        />
                        <Typography variant="body2">{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              )}
              {activePanel === 2 && (
                <Stack spacing={1.4}>
                  <Typography variant="h4">Dynamic rules</Typography>
                  {dynamicRules.map((rule) => (
                    <Box
                      key={rule.id}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "rgba(255,255,255,0.58)",
                        border: "1px solid rgba(23,23,31,0.08)",
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" spacing={1}>
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>
                          {rule.label}
                        </Typography>
                        <Switch checked={rule.enabled} size="small" />
                      </Stack>
                      <Typography variant="body2" sx={{ color: "rgba(23,23,31,0.62)" }}>
                        {rule.summary}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </Surface>

            <Surface
              light
              sx={{
                p: { xs: 2, md: 3 },
                minHeight: 640,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden",
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                <Stack>
                  <Typography variant="h4">{payload.title}</Typography>
                  <Typography variant="body2" sx={{ color: "rgba(23,23,31,0.62)" }}>
                    Dynamic · signed · version 12
                  </Typography>
                </Stack>
                <HealthScoreBadge score={health.overall} />
              </Stack>
              <Box
                component={motion.div}
                animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                sx={{
                  position: "relative",
                  my: 4,
                  mx: "auto",
                  width: "min(100%, 520px)",
                  aspectRatio: "1 / 1.18",
                  borderRadius: 4,
                  p: { xs: 2, sm: 3 },
                  background: `linear-gradient(145deg, ${designer.background}, ${alpha(designer.accent, 0.24)})`,
                  border: "1px solid rgba(23,23,31,0.1)",
                  boxShadow: "0 28px 90px rgba(23,23,31,0.2)",
                }}
              >
                <Stack alignItems="center" justifyContent="center" sx={{ height: "100%", gap: 2 }}>
                  <Box
                    sx={{
                      width: "min(92%, 390px)",
                      aspectRatio: "1 / 1",
                      borderRadius: designer.moduleShape === "circle" ? "50%" : 3,
                      p: 2,
                      bgcolor: designer.transparent ? "transparent" : designer.background,
                      boxShadow: designer.transparent ? "none" : "0 18px 48px rgba(0,0,0,0.18)",
                    }}
                  >
                    <canvas
                      ref={canvasRef}
                      aria-label="QR code preview"
                      width={560}
                      height={560}
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "block",
                        borderRadius:
                          designer.moduleShape === "circle"
                            ? "50%"
                            : designer.moduleShape === "rounded" || designer.moduleShape === "smooth"
                              ? 18
                              : 4,
                      }}
                    />
                  </Box>
                  <Typography variant="overline" sx={{ color: designer.foreground, fontWeight: 900 }}>
                    {designer.frame === "none" ? "Auric QR" : `${designer.frame} ready`}
                  </Typography>
                </Stack>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(["png", "svg", "pdf", "jpg", "webp"] as ExportFormat[]).map((format) => (
                  <Tooltip key={format} title={`Export ${format.toUpperCase()}`}>
                    <IconButton
                      aria-label={`Export ${format.toUpperCase()}`}
                      onClick={() => exportAsset(format)}
                      sx={{
                        width: 44,
                        height: 44,
                        bgcolor: "rgba(23,23,31,0.08)",
                        color: "#17171f",
                        "&:hover": { bgcolor: "rgba(23,23,31,0.14)" },
                      }}
                    >
                      <ExportIcon />
                    </IconButton>
                  </Tooltip>
                ))}
              </Stack>
            </Surface>

            <Surface light sx={{ p: 2.25 }}>
              <Stack spacing={3}>
                <Typography variant="h4">Visual system</Typography>
                <Stack spacing={1}>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    Palette
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {palettePresets.map((palette) => (
                      <Tooltip key={palette.name} title={palette.name}>
                        <IconButton
                          aria-label={palette.name}
                          onClick={() =>
                            setDesigner({
                              foreground: palette.foreground,
                              background: palette.background,
                              accent: palette.accent,
                            })
                          }
                          sx={{
                            width: 42,
                            height: 42,
                            border: "1px solid rgba(23,23,31,0.12)",
                            background: `linear-gradient(135deg, ${palette.foreground} 0 48%, ${palette.background} 48% 72%, ${palette.accent} 72%)`,
                          }}
                        />
                      </Tooltip>
                    ))}
                  </Stack>
                </Stack>
                <ColorField label="Foreground" value={designer.foreground} onChange={(foreground) => setDesigner({ foreground })} />
                <ColorField label="Background" value={designer.background} onChange={(background) => setDesigner({ background })} />
                <ColorField label="Accent" value={designer.accent} onChange={(accent) => setDesigner({ accent })} />
                <Stack spacing={1}>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    Module shape
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={designer.moduleShape}
                    onChange={(_, value: QrDesignerState["moduleShape"] | null) => value && setDesigner({ moduleShape: value })}
                    sx={{ flexWrap: "wrap", gap: 0.75 }}
                  >
                    {["square", "rounded", "circle", "smooth", "artistic", "futuristic"].map((shape) => (
                      <ToggleButton key={shape} value={shape} sx={{ borderRadius: 999, border: "1px solid rgba(23,23,31,0.12) !important" }}>
                        {shape}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </Stack>
                <ControlSlider
                  label="Logo scale"
                  value={Math.round(designer.logoScale * 100)}
                  onChange={(value) => setDesigner({ logoScale: value / 100 })}
                  min={4}
                  max={30}
                />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <FormControlLabel
                    control={<Checkbox checked={designer.gradient} onChange={(event) => setDesigner({ gradient: event.target.checked })} />}
                    label="Gradient"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={designer.transparent} onChange={(event) => setDesigner({ transparent: event.target.checked })} />}
                    label="Transparent"
                  />
                </Stack>
                <Select
                  size="small"
                  value={designer.errorCorrection}
                  onChange={(event) => setDesigner({ errorCorrection: event.target.value as QrDesignerState["errorCorrection"] })}
                >
                  {["L", "M", "Q", "H"].map((level) => (
                    <MenuItem key={level} value={level}>
                      Error correction {level}
                    </MenuItem>
                  ))}
                </Select>
                <HealthPanel health={health} />
              </Stack>
            </Surface>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.2}>
      <Box
        component="input"
        aria-label={label}
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        sx={{
          width: 42,
          height: 42,
          border: 0,
          borderRadius: 2,
          overflow: "hidden",
          bgcolor: "transparent",
          p: 0,
        }}
      />
      <TextField label={label} size="small" value={value} onChange={(event) => onChange(event.target.value)} fullWidth />
    </Stack>
  );
}

function ControlSlider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <Stack spacing={1}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="body2" sx={{ fontWeight: 800 }}>
          {label}
        </Typography>
        <Typography variant="body2">{value}%</Typography>
      </Stack>
      <Slider value={value} min={min} max={max} onChange={(_, next) => onChange(next as number)} />
    </Stack>
  );
}

function HealthPanel({ health }: { health: ReturnType<typeof scoreQrHealth> }) {
  return (
    <Stack spacing={1.4}>
      <Typography variant="body2" sx={{ fontWeight: 900 }}>
        QR health
      </Typography>
      {[
        ["Readability", health.readability],
        ["Accessibility", health.accessibility],
        ["Printability", health.printability],
        ["Contrast", health.contrast],
        ["Reliability", health.reliability],
      ].map(([label, value]) => (
        <Stack key={label} spacing={0.6}>
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="body2">{label}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 800 }}>
              {value}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={Number(value)}
            sx={{
              height: 7,
              borderRadius: 999,
              bgcolor: "rgba(23,23,31,0.1)",
              "& .MuiLinearProgress-bar": {
                borderRadius: 999,
              },
            }}
          />
        </Stack>
      ))}
      <Divider />
      {(health.warnings.length > 0 ? health.warnings : health.suggestions).slice(0, 2).map((item) => (
        <Typography key={item} variant="body2" sx={{ color: "rgba(23,23,31,0.66)" }}>
          {item}
        </Typography>
      ))}
    </Stack>
  );
}

function AnalyticsSection() {
  const liveScans = usePlatformStore((state) => state.liveScans);
  const [chartsReady, setChartsReady] = useState(false);

  useEffect(() => {
    setChartsReady(true);
  }, []);

  return (
    <Box
      id="analytics"
      component="section"
      sx={{
        bgcolor: "#171216",
        color: "#fffdfa",
        py: { xs: 9, md: 14 },
      }}
    >
      <Container maxWidth="xl">
        <Stack spacing={5}>
          <SectionHeading
            eyebrow="Analytics"
            title="Scan intelligence with realtime pulse."
            body="Measure live scans, unique visitors, city-level demand, devices, browsers, campaigns, and conversion quality."
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1.35fr 0.65fr" },
              gap: 2,
            }}
          >
            <Surface sx={{ p: { xs: 2, md: 3 }, minHeight: 430 }}>
              <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                <Stack>
                  <Typography variant="h4">Campaign performance</Typography>
                  <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.62)" }}>
                    Live scans: {liveScans.toLocaleString()}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {["Total scans", "Unique scans", "Engagement", "Retargeting"].map((label) => (
                    <Chip key={label} label={label} />
                  ))}
                </Stack>
              </Stack>
              <Box sx={{ width: "100%", height: 320 }}>
                {chartsReady ? (
                  <ResponsiveContainer>
                    <AreaChart data={scanTimeline}>
                      <defs>
                        <linearGradient id="scans" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#c8a45d" stopOpacity={0.64} />
                          <stop offset="100%" stopColor="#c8a45d" stopOpacity={0.04} />
                        </linearGradient>
                        <linearGradient id="unique" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#0fae96" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#0fae96" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,253,250,0.08)" vertical={false} />
                      <XAxis dataKey="label" stroke="rgba(255,253,250,0.54)" tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,253,250,0.54)" tickLine={false} axisLine={false} />
                      <ChartTooltip
                        contentStyle={{
                          background: "#17171f",
                          border: "1px solid rgba(255,253,250,0.12)",
                          borderRadius: 8,
                        }}
                      />
                      <Area type="monotone" dataKey="scans" stroke="#c8a45d" fill="url(#scans)" strokeWidth={3} />
                      <Area type="monotone" dataKey="unique" stroke="#0fae96" fill="url(#unique)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <ChartSkeleton />
                )}
              </Box>
            </Surface>
            <Stack spacing={2}>
              <Surface sx={{ p: 2.5, minHeight: 206 }}>
                <Typography variant="h4" sx={{ mb: 2 }}>
                  Device mix
                </Typography>
                <Box sx={{ width: "100%", height: 146 }}>
                  {chartsReady ? (
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={deviceData} innerRadius={42} outerRadius={68} paddingAngle={4} dataKey="value">
                          {deviceData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          contentStyle={{
                            background: "#17171f",
                            border: "1px solid rgba(255,253,250,0.12)",
                            borderRadius: 8,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <ChartSkeleton compact />
                  )}
                </Box>
              </Surface>
              <Surface sx={{ p: 2.5, minHeight: 206 }}>
                <Typography variant="h4" sx={{ mb: 2 }}>
                  Countries
                </Typography>
                <Box sx={{ width: "100%", height: 146 }}>
                  {chartsReady ? (
                    <ResponsiveContainer>
                      <BarChart data={countryData}>
                        <XAxis dataKey="label" stroke="rgba(255,253,250,0.54)" tickLine={false} axisLine={false} />
                        <YAxis hide />
                        <Bar dataKey="scans" radius={[8, 8, 2, 2]}>
                          {countryData.map((entry, index) => (
                            <Cell
                              key={entry.label}
                              fill={[auricTokens.color.gold, auricTokens.color.jade, auricTokens.color.cobalt, auricTokens.color.rose, auricTokens.color.copper][index]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <ChartSkeleton compact />
                  )}
                </Box>
              </Surface>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function ChartSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <Box
      aria-hidden
      sx={{
        width: "100%",
        height: "100%",
        display: "grid",
        gridTemplateColumns: compact ? "repeat(5, 1fr)" : "repeat(7, 1fr)",
        alignItems: "end",
        gap: 1,
      }}
    >
      {Array.from({ length: compact ? 5 : 7 }, (_, index) => (
        <Box
          key={index}
          sx={{
            height: `${30 + ((index * 17) % 58)}%`,
            borderRadius: 2,
            bgcolor: alpha([auricTokens.color.gold, auricTokens.color.jade, auricTokens.color.cobalt, auricTokens.color.rose][index % 4], 0.35),
          }}
        />
      ))}
    </Box>
  );
}

function CampaignSection() {
  const campaigns = usePlatformStore((state) => state.campaigns);

  return (
    <Box id="campaigns" component="section" sx={{ bgcolor: "#fffaf1", color: "#17171f", py: { xs: 9, md: 14 } }}>
      <Container maxWidth="xl">
        <Stack spacing={5}>
          <SectionHeading
            eyebrow="Campaigns"
            title="Organize every QR initiative."
            body="Events, restaurants, weddings, product packaging, conferences, businesses, and public creator galleries stay structured from day one."
            light
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            {campaigns.map((campaign) => (
              <Surface key={campaign.id} light sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Chip label={campaign.category} />
                    <Chip label={campaign.status} color={campaign.status === "live" ? "success" : "default"} />
                  </Stack>
                  <Typography variant="h4">{campaign.name}</Typography>
                  <Stack direction="row" spacing={1}>
                    <MetricBlock label="Scans" value={campaign.scans.toLocaleString()} />
                    <MetricBlock label="Unique" value={campaign.uniqueScans.toLocaleString()} />
                  </Stack>
                  <Stack spacing={0.8}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Conversion</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 900 }}>
                        {campaign.conversionRate}%
                      </Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={campaign.conversionRate * 3} />
                  </Stack>
                </Stack>
              </Surface>
            ))}
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "0.9fr 1.1fr" },
              gap: 2,
            }}
          >
            <Surface light sx={{ p: 3 }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Public profiles
              </Typography>
              <Box
                sx={{
                  borderRadius: 3,
                  p: 2.5,
                  color: "#fffdfa",
                  background:
                    "linear-gradient(135deg, #17171f 0%, #2b1e24 48%, #4b3828 100%)",
                  minHeight: 260,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Stack direction="row" justifyContent="space-between">
                  <Chip label="app.com/u/caleb" sx={{ color: "#fffdfa" }} />
                  <Chip label="Public analytics" sx={{ color: "#fffdfa" }} />
                </Stack>
                <Stack>
                  <Typography variant="h3">Caleb Studio</Typography>
                  <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.68)" }}>
                    QR galleries, social links, branded templates, and portfolio-grade landing pages.
                  </Typography>
                </Stack>
              </Box>
            </Surface>
            <Surface light sx={{ p: 3 }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Poster generator
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  gap: 1.5,
                }}
              >
                {["Flyer", "Restaurant sign", "Wedding card", "Event pass"].map((format, index) => (
                  <Box
                    key={format}
                    sx={{
                      minHeight: 132,
                      borderRadius: 3,
                      p: 2,
                      bgcolor: alpha([auricTokens.color.gold, auricTokens.color.jade, auricTokens.color.cobalt, auricTokens.color.rose][index], 0.16),
                      border: "1px solid rgba(23,23,31,0.08)",
                    }}
                  >
                    <Typography variant="h4">{format}</Typography>
                    <Typography variant="body2" sx={{ color: "rgba(23,23,31,0.62)" }}>
                      Integrated QR layout, print margins, and export presets.
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Surface>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function EnterpriseSection() {
  return (
    <Box id="security" component="section" sx={{ bgcolor: "#0c0c10", color: "#fffdfa", py: { xs: 9, md: 14 } }}>
      <Container maxWidth="xl">
        <Stack spacing={5}>
          <SectionHeading
            eyebrow="Enterprise"
            title="Security, teams, billing, and operations."
            body="Workspace roles, brand kits, white label domains, audit logs, bot protection, malicious URL detection, and admin moderation."
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            {[
              ["Owner", "Billing, domains, security, data export"],
              ["Admin", "Members, brand kits, campaign policy"],
              ["Editor", "QR creation, templates, posters"],
              ["Viewer", "Analytics, exports, reports"],
            ].map(([role, details]) => (
              <Surface key={role} sx={{ p: 2.5 }}>
                <ShieldIcon sx={{ color: auricTokens.color.gold, mb: 2 }} />
                <Typography variant="h4">{role}</Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.64)" }}>
                  {details}
                </Typography>
              </Surface>
            ))}
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Surface sx={{ p: 3 }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Admin platform
              </Typography>
              <Stack spacing={1.2}>
                {["User management", "Fraud detection", "Abuse moderation", "Subscription controls", "QR abuse detection"].map((item) => (
                  <Stack key={item} direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: auricTokens.color.jade }} />
                    <Typography variant="body2">{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Surface>
            <Surface sx={{ p: 3 }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Billing architecture
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {["Stripe", "Subscriptions", "Invoices", "VAT", "Usage limits", "Coupons", "Free trials", "Team billing"].map((item) => (
                  <Chip key={item} label={item} />
                ))}
              </Stack>
            </Surface>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function DeveloperSection() {
  return (
    <Box id="developers" component="section" sx={{ bgcolor: "#f7f2e8", color: "#17171f", py: { xs: 9, md: 14 } }}>
      <Container maxWidth="xl">
        <Stack spacing={5}>
          <SectionHeading
            eyebrow="Developers"
            title="APIs, webhooks, keys, and rate limits."
            body="REST and GraphQL contracts with signed webhook delivery, usage-aware API keys, and edge-safe redirect primitives."
            light
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Surface light sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <CommandIcon />
                <Typography variant="h4">GraphQL mutation</Typography>
              </Stack>
              <Box
                component="pre"
                sx={{
                  m: 0,
                  p: 2,
                  overflow: "auto",
                  borderRadius: 2,
                  bgcolor: "#17171f",
                  color: "#fffdfa",
                  fontSize: 13,
                  lineHeight: 1.7,
                }}
              >
                {`mutation CreateDynamicQr($input: CreateDynamicQrInput!) {
  createDynamicQr(input: $input) {
    id
    shortUrl
    status
  }
}`}
              </Box>
            </Surface>
            <Surface light sx={{ p: 3 }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Webhook events
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1 }}>
                {apiEvents.map((event) => (
                  <Box key={event} sx={{ borderRadius: 2, p: 1.5, bgcolor: "rgba(255,255,255,0.62)" }}>
                    <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 800 }}>
                      {event}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Surface>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function MarketplaceSection() {
  return (
    <Box component="section" sx={{ bgcolor: "#fffaf1", color: "#17171f", pb: { xs: 9, md: 14 } }}>
      <Container maxWidth="xl">
        <Stack spacing={4}>
          <SectionHeading
            eyebrow="Marketplace"
            title="Templates that can ship as products."
            body="Creators can publish, sell, share, remix, and import premium QR templates with license-aware assets."
            light
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            {templateCards.map((template) => (
              <Surface key={template.title} light sx={{ p: 2, overflow: "hidden" }}>
                <Box
                  sx={{
                    height: 180,
                    borderRadius: 3,
                    mb: 2,
                    background: `linear-gradient(135deg, ${alpha(template.accent, 0.92)}, ${alpha("#17171f", 0.92)})`,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <MiniQr color="#fffaf1" accent={template.accent} />
                </Box>
                <Typography variant="h4">{template.title}</Typography>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
                  <Typography variant="body2" sx={{ color: "rgba(23,23,31,0.62)" }}>
                    {template.category}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 900 }}>
                    {template.price}
                  </Typography>
                </Stack>
              </Surface>
            ))}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function LegalConsentSection() {
  const links = [
    ["Terms", "/legal/terms"],
    ["Privacy", "/legal/privacy"],
    ["Cookies", "/legal/cookies"],
    ["GDPR", "/legal/gdpr"],
    ["DPA", "/legal/dpa"],
    ["Security", "/legal/security"],
    ["Refunds", "/legal/refunds"],
    ["Acceptable Use", "/legal/acceptable-use"],
    ["Copyright", "/legal/copyright"],
    ["Impressum", "/legal/impressum"],
  ];

  return (
    <Box sx={{ bgcolor: "#0c0c10", color: "#fffdfa", py: { xs: 8, md: 10 } }}>
      <Container maxWidth="xl">
        <Stack spacing={3}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={3}>
            <Stack spacing={1} sx={{ maxWidth: 560 }}>
              <Typography variant="h3">Auric</Typography>
              <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.62)" }}>
                Premium QR infrastructure for teams that treat every scan as a branded customer moment.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ maxWidth: 720 }}>
              {links.map(([label, href]) => (
                <Button key={href} href={href} variant="outlined" size="small">
                  {label}
                </Button>
              ))}
            </Stack>
          </Stack>
          <Divider sx={{ borderColor: "rgba(255,253,250,0.12)" }} />
          <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.5)" }}>
            CDN, Redis, queues, object storage, edge redirects, audit logs, signed QR codes, and multi-region deployment targets are encoded in the platform architecture.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}

function CookieConsent() {
  const consent = usePlatformStore((state) => state.consent);
  const setConsent = usePlatformStore((state) => state.setConsent);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(consent.updatedAt === null);
  }, [consent.updatedAt]);

  return (
    <AnimatePresence>
      {open && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          sx={{
            position: "fixed",
            left: { xs: 12, md: 24 },
            right: { xs: 12, md: "auto" },
            bottom: { xs: 12, md: 24 },
            zIndex: 40,
            width: { xs: "auto", md: 430 },
            borderRadius: 3,
            p: 2,
            ...glassSurface,
          }}
        >
          <Stack spacing={1.5}>
            <Typography variant="h4">Privacy controls</Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,253,250,0.68)" }}>
              Granular consent is stored with history for analytics, marketing, and preferences.
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <FormControlLabel
                control={<Checkbox checked disabled />}
                label="Essential"
              />
              <FormControlLabel
                control={<Checkbox checked={consent.analytics} onChange={(event) => setConsent({ analytics: event.target.checked })} />}
                label="Analytics"
              />
              <FormControlLabel
                control={<Checkbox checked={consent.marketing} onChange={(event) => setConsent({ marketing: event.target.checked })} />}
                label="Marketing"
              />
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={() => {
                  setConsent({ analytics: true, marketing: true, preferences: true });
                  setOpen(false);
                }}
              >
                Accept
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setConsent({ analytics: false, marketing: false, preferences: true });
                  setOpen(false);
                }}
              >
                Essential Only
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}
    </AnimatePresence>
  );
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const actions = [
    "Create dynamic QR",
    "Import brand kit",
    "Open campaign analytics",
    "Generate poster",
    "Create API key",
    "Review abuse queue",
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3, ...glassSurface } } }}
    >
      <DialogTitle sx={{ color: "#fffdfa" }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <CommandIcon />
          <span>Command palette</span>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1.2}>
          <TextField autoFocus placeholder="Search actions, campaigns, templates..." />
          {actions.map((action) => (
            <Button
              key={action}
              onClick={onClose}
              startIcon={<SparkIcon />}
              sx={{ justifyContent: "flex-start", color: "#fffdfa", bgcolor: "rgba(255,253,250,0.06)" }}
            >
              {action}
            </Button>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

function SectionHeading({
  eyebrow,
  title,
  body,
  light = false,
}: {
  eyebrow: string;
  title: string;
  body: string;
  light?: boolean;
}) {
  return (
    <Stack spacing={1.5} sx={{ maxWidth: 920 }}>
      <Typography
        variant="overline"
        sx={{
          color: light ? "rgba(23,23,31,0.6)" : "rgba(255,253,250,0.58)",
          fontWeight: 900,
        }}
      >
        {eyebrow}
      </Typography>
      <Typography variant="h2" sx={{ color: light ? "#17171f" : "#fffdfa" }}>
        {title}
      </Typography>
      <Typography variant="body1" sx={{ color: light ? "rgba(23,23,31,0.68)" : "rgba(255,253,250,0.66)" }}>
        {body}
      </Typography>
    </Stack>
  );
}

function Surface({
  children,
  light = false,
  sx,
}: {
  children: ReactNode;
  light?: boolean;
  sx?: Record<string, unknown>;
}) {
  return (
    <Box
      sx={{
        borderRadius: 3,
        ...(light ? lightGlassSurface : glassSurface),
        ...(sx ?? {}),
      }}
    >
      {children}
    </Box>
  );
}

function MetricBlock({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ flex: 1, borderRadius: 2, p: 1.5, bgcolor: "rgba(255,255,255,0.58)" }}>
      <Typography variant="body2" sx={{ color: "rgba(23,23,31,0.58)" }}>
        {label}
      </Typography>
      <Typography variant="h4">{value}</Typography>
    </Box>
  );
}

function MiniQr({ color, accent }: { color: string; accent: string }) {
  const blocks = [0, 1, 2, 4, 6, 8, 10, 14, 16, 17, 18, 21, 23, 25, 27, 28, 30, 34, 36, 39, 40, 42, 45, 48];

  return (
    <Box
      sx={{
        width: 96,
        aspectRatio: "1 / 1",
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: 0.7,
        p: 1,
        borderRadius: 2,
        bgcolor: alpha(color, 0.12),
      }}
    >
      {Array.from({ length: 49 }, (_, index) => (
        <Box
          key={index}
          sx={{
            borderRadius: 0.7,
            bgcolor: blocks.includes(index) ? color : alpha(accent, 0.25),
          }}
        />
      ))}
    </Box>
  );
}
