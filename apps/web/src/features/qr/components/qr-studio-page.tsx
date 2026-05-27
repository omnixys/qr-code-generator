"use client";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import GitHubIcon from "@mui/icons-material/GitHub";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { DesignControls } from "./design-controls";
import { HeroScene } from "./hero-scene";
import { QrContentForm } from "./qr-content-form";
import { QrPreview } from "./qr-preview";

const MotionBox = motion.create(Box);
const MotionPaper = motion.create(Paper);

function MagneticButton({
  href,
  variant,
  children,
  endIcon,
}: Readonly<{
  href: string;
  variant: "contained" | "outlined";
  children: React.ReactNode;
  endIcon?: React.ReactNode;
}>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.35 });

  return (
    <MotionBox
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.035 }}
      whileTap={{ scale: 0.98 }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.14);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      sx={{ width: { xs: "100%", sm: "auto" } }}
    >
      <Button
        href={href}
        size="large"
        variant={variant}
        endIcon={endIcon}
        sx={{
          width: { xs: "100%", sm: "auto" },
          px: 3.2,
          boxShadow:
            variant === "contained" ? "0 18px 48px rgba(45, 109, 255, 0.24)" : "none",
        }}
      >
        {children}
      </Button>
    </MotionBox>
  );
}

function AppNav() {
  return (
    <Box
      component="header"
      sx={{
        position: "fixed",
        top: 16,
        left: 0,
        right: 0,
        zIndex: 20,
        px: { xs: 1.5, md: 3 },
        pointerEvents: "none",
      }}
    >
      <Container maxWidth="xl" disableGutters>
        <Paper
          elevation={0}
          sx={{
            pointerEvents: "auto",
            mx: "auto",
            width: "min(100%, 1040px)",
            px: { xs: 1.2, sm: 1.5 },
            py: 1,
            borderRadius: "999px",
            border: "1px solid rgba(8,9,11,0.08)",
            background: "rgba(255,255,255,0.62)",
            boxShadow: "0 18px 70px rgba(8, 9, 11, 0.09)",
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  color: "white",
                  background: "linear-gradient(135deg, #08090b, #2d6dff)",
                  boxShadow: "0 12px 28px rgba(45, 109, 255, 0.24)",
                }}
              >
                <BoltRoundedIcon fontSize="small" />
              </Box>
              <Typography sx={{ fontWeight: 760 }}>QR Studio</Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={{ xs: 0.5, sm: 1.5 }}
              sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}
            >
              <Link
                href="#studio"
                color="text.secondary"
                sx={{ fontSize: 14, fontWeight: 650 }}
              >
                Studio
              </Link>
              <Link
                href="/privacy"
                color="text.secondary"
                sx={{ fontSize: 14, fontWeight: 650 }}
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                color="text.secondary"
                sx={{ fontSize: 14, fontWeight: 650 }}
              >
                Terms
              </Link>
            </Stack>
            <Button href="#studio" variant="contained" size="small">
              Create
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

function HeroSection() {
  const { scrollYProgress } = useScroll();
  const sceneY = useTransform(scrollYProgress, [0, 0.38], [0, 130]);
  const copyY = useTransform(scrollYProgress, [0, 0.28], [0, -54]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.24], [1, 0.34]);

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        minHeight: { xs: "86svh", md: "82svh" },
        overflow: "hidden",
        display: "grid",
        alignItems: "center",
        pt: { xs: 12, md: 14 },
        pb: { xs: 7, md: 8 },
      }}
    >
      <MotionBox style={{ y: sceneY }} sx={{ position: "absolute", inset: 0 }}>
        <HeroScene />
      </MotionBox>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(246,247,249,0.98) 0%, rgba(246,247,249,0.74) 36%, rgba(246,247,249,0.12) 74%)",
        }}
      />
      <MotionBox
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.22 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          mixBlendMode: "multiply",
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(8,9,11,0.16) 0.6px, transparent 0.6px)",
          backgroundSize: "4px 4px",
        }}
      />
      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 2 }}>
        <MotionBox
          style={{ y: copyY, opacity: copyOpacity }}
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            width: { xs: "100%", md: "min(690px, 54vw)" },
            pt: { xs: 4, md: 2 },
          }}
        >
          <Chip
            label="Browser-native QR design"
            variant="outlined"
            sx={{
              mb: 3,
              background: "rgba(255,255,255,0.58)",
              borderColor: "rgba(8,9,11,0.1)",
              fontWeight: 700,
            }}
          />
          <Typography
            component="h1"
            variant="h1"
            sx={{
              fontSize: {
                xs: "clamp(3.45rem, 18vw, 5rem)",
                md: "clamp(5.4rem, 9vw, 9rem)",
              },
              maxWidth: 820,
            }}
          >
            Beautiful QR codes, instantly.
          </Typography>
          <Typography
            sx={{
              mt: 2.5,
              maxWidth: 560,
              color: "text.secondary",
              fontSize: { xs: 18, md: 22 },
              lineHeight: 1.55,
            }}
          >
            A cinematic QR studio for polished links, contact cards, WiFi access,
            events, locations and more.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ mt: 4 }}>
            <MagneticButton
              href="#studio"
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
            >
              Open studio
            </MagneticButton>
            <MagneticButton href="#preview" variant="outlined">
              View preview
            </MagneticButton>
          </Stack>
        </MotionBox>
      </Container>
    </Box>
  );
}

function StudioSection() {
  return (
    <Box
      id="studio"
      component="main"
      sx={{
        position: "relative",
        zIndex: 3,
        py: { xs: 5, md: 9 },
      }}
    >
      <Container maxWidth="xl">
        <Stack spacing={{ xs: 3, md: 4 }}>
          <MotionBox
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            sx={{ maxWidth: 780 }}
          >
            <Typography variant="h2" sx={{ fontSize: { xs: 42, md: 72 } }}>
              Studio-grade customization.
            </Typography>
          </MotionBox>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "minmax(0, 1fr) minmax(390px, 0.48fr)",
              },
              gap: { xs: 2.4, lg: 3 },
              alignItems: "start",
            }}
          >
            <MotionPaper
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              elevation={0}
              sx={{
                border: "1px solid rgba(8,9,11,0.08)",
                borderRadius: "28px",
                p: { xs: 2, sm: 3, md: 3.5 },
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.84), rgba(255,255,255,0.58))",
                boxShadow: "0 28px 100px rgba(8, 9, 11, 0.1)",
              }}
            >
              <Stack spacing={3.5}>
                <QrContentForm />
                <Divider />
                <DesignControls />
              </Stack>
            </MotionPaper>

            <Box id="preview">
              <QrPreview />
            </Box>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

function Footer() {
  return (
    <Box component="footer" sx={{ py: 5 }}>
      <Container maxWidth="xl">
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            borderTop: "1px solid",
            borderColor: "divider",
            pt: 3,
          }}
        >
          <Typography color="text.secondary" sx={{ fontSize: 14 }}>
            QR Studio V1. No analytics, no tracking, no backend.
          </Typography>
          <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
            <Link href="/impressum" color="text.secondary" sx={{ fontSize: 14 }}>
              Impressum
            </Link>
            <Link href="/datenschutz" color="text.secondary" sx={{ fontSize: 14 }}>
              Datenschutz
            </Link>
            <Link href="/terms" color="text.secondary" sx={{ fontSize: 14 }}>
              Terms
            </Link>
            <Link href="/privacy" color="text.secondary" sx={{ fontSize: 14 }}>
              Privacy
            </Link>
            <Link
              href="https://github.com/omnixys/qr-code-generator"
              target="_blank"
              rel="noreferrer"
              color="text.secondary"
              sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: 14 }}
            >
              <GitHubIcon sx={{ fontSize: 16 }} />
              GitHub
            </Link>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}

export function QrStudioPage() {
  return (
    <Box>
      <AppNav />
      <HeroSection />
      <StudioSection />
      <Footer />
    </Box>
  );
}
