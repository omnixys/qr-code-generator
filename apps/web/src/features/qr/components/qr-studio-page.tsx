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
import { emitCinematicBurst } from "../cinematic-events";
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
  burstIntensity = 1,
}: Readonly<{
  href: string;
  variant: "contained" | "outlined";
  children: React.ReactNode;
  endIcon?: React.ReactNode;
  burstIntensity?: number;
}>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 240, damping: 16, mass: 0.32 });
  const springY = useSpring(y, { stiffness: 240, damping: 16, mass: 0.32 });

  return (
    <MotionBox
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.048 }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const pointerX = event.clientX - rect.left;
        const pointerY = event.clientY - rect.top;
        
        x.set((pointerX - centerX) * 0.18);
        y.set((pointerY - centerY) * 0.22);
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
        onClick={(event) => emitCinematicBurst(event.nativeEvent, burstIntensity)}
        sx={{
          position: "relative",
          overflow: "hidden",
          width: { xs: "100%", sm: "auto" },
          px: 3.6,
          py: 1.6,
          fontWeight: 720,
          fontSize: 15.5,
          boxShadow:
            variant === "contained" 
              ? "0 24px 64px rgba(45, 109, 255, 0.32), 0 8px 16px rgba(45, 109, 255, 0.2)" 
              : "none",
          border: variant === "outlined" ? "1.5px solid rgba(45, 109, 255, 0.3)" : "none",
          backdropFilter: variant === "outlined" ? "blur(8px)" : "none",
          transition: "all 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: "-40%",
            background:
              variant === "contained"
                ? "radial-gradient(circle, rgba(126,231,255,0.32), transparent 42%)"
                : "radial-gradient(circle, rgba(45,109,255,0.12), transparent 46%)",
            opacity: 0,
            transform: "translate3d(-20%, 18%, 0) scale(0.7)",
            transition: "opacity 0.4s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
          },
          "& > *": {
            position: "relative",
            zIndex: 1,
          },
          "&:hover": {
            boxShadow:
              variant === "contained" 
                ? "0 32px 80px rgba(45, 109, 255, 0.42)" 
                : "0 8px 24px rgba(45, 109, 255, 0.18)",
            "&::after": {
              opacity: 1,
              transform: "translate3d(16%, -12%, 0) scale(1)",
            },
          },
        }}
      >
        {children}
      </Button>
    </MotionBox>
  );
}

function AppNav() {
  const { scrollY } = useScroll();
  const navBgOpacity = useTransform(scrollY, [0, 120], [0.52, 0.78]);
  const navBlur = useTransform(scrollY, [0, 120], [6, 12]);

  return (
    <Box
      component="header"
      sx={{
        position: "fixed",
        top: 16,
        left: 0,
        right: 0,
        zIndex: 30,
        px: { xs: 1.5, md: 3 },
        pointerEvents: "none",
      }}
    >
      <Container maxWidth="xl" disableGutters>
        <MotionPaper
          elevation={0}
          style={{
            opacity: navBgOpacity,
          }}
          sx={{
            pointerEvents: "auto",
            mx: "auto",
            width: "min(100%, 1040px)",
            px: { xs: 1.2, sm: 1.5 },
            py: 1.2,
            borderRadius: "999px",
            border: "1.2px solid rgba(8,9,11,0.1)",
            background: "rgba(255,255,255,0.68)",
            boxShadow: "0 24px 80px rgba(8, 9, 11, 0.12)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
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
                  width: 36,
                  height: 36,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  color: "white",
                  background: "linear-gradient(135deg, #08090b, #2d6dff)",
                  boxShadow: "0 12px 32px rgba(45, 109, 255, 0.32)",
                  fontWeight: 820,
                }}
              >
                <BoltRoundedIcon fontSize="small" />
              </Box>
              <Typography sx={{ fontWeight: 780, fontSize: 15.5 }}>QR Studio</Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={{ xs: 0.5, sm: 1.8 }}
              sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}
            >
              <Link
                href="#studio"
                color="text.secondary"
                sx={{ 
                  fontSize: 14.5, 
                  fontWeight: 680,
                  transition: "color 0.3s ease",
                  "&:hover": { color: "#2d6dff" }
                }}
              >
                Studio
              </Link>
              <Link
                href="/privacy"
                color="text.secondary"
                sx={{ 
                  fontSize: 14.5, 
                  fontWeight: 680,
                  transition: "color 0.3s ease",
                  "&:hover": { color: "#2d6dff" }
                }}
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                color="text.secondary"
                sx={{ 
                  fontSize: 14.5, 
                  fontWeight: 680,
                  transition: "color 0.3s ease",
                  "&:hover": { color: "#2d6dff" }
                }}
              >
                Terms
              </Link>
            </Stack>
            <Button 
              href="#studio" 
              variant="contained" 
              size="small"
              onClick={(event) => emitCinematicBurst(event.nativeEvent, 0.85)}
              sx={{
                position: "relative",
                overflow: "hidden",
                fontWeight: 720,
                boxShadow: "0 12px 32px rgba(45, 109, 255, 0.28)",
                "&::after": {
                  content: '""',
                  position: "absolute",
                  inset: "-60%",
                  background: "radial-gradient(circle, rgba(126,231,255,0.34), transparent 44%)",
                  opacity: 0,
                  transition: "opacity 0.3s ease",
                },
                "&:hover::after": {
                  opacity: 1,
                },
              }}
            >
              Create
            </Button>
          </Stack>
        </MotionPaper>
      </Container>
    </Box>
  );
}

function HeroSection() {
  const { scrollYProgress } = useScroll();
  const sceneY = useTransform(scrollYProgress, [0, 0.42], [0, 160]);
  const copyY = useTransform(scrollYProgress, [0, 0.32], [0, -72]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.28], [1, 0.24]);
  const scaleProgress = useTransform(scrollYProgress, [0, 0.18], [1, 0.92]);

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        minHeight: "140svh",
        overflow: "hidden",
        display: "grid",
        alignItems: "center",
        pt: { xs: 12, md: 14 },
        pb: { xs: 8, md: 12 },
      }}
    >
      <MotionBox style={{ y: sceneY }} sx={{ position: "absolute", inset: 0 }}>
        <HeroScene />
      </MotionBox>
      
      {/* Left-side gradient - more dramatic */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(246,247,249,0.96) 0%, rgba(246,247,249,0.68) 32%, rgba(246,247,249,0.08) 68%, rgba(246,247,249,0) 100%)",
          pointerEvents: "none",
        }}
      />
      
      {/* Grain/texture overlay */}
      <MotionBox
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.28 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          mixBlendMode: "multiply",
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(8,9,11,0.18) 0.7px, transparent 0.7px)",
          backgroundSize: "4px 4px",
        }}
      />
      
      {/* Vignette effect */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.08) 0%, rgba(8,9,11,0.12) 100%)",
        }}
      />
      
      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 2 }}>
        <MotionBox
          style={{ y: copyY, opacity: copyOpacity }}
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            width: { xs: "100%", md: "min(740px, 58vw)" },
            pt: { xs: 6, md: 4 },
          }}
        >
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <Chip
            label="✨ Cinematic QR design studio"
            variant="outlined"
            sx={{
              mb: 4,
              background: "rgba(255,255,255,0.62)",
              borderColor: "rgba(8,9,11,0.12)",
              fontWeight: 720,
              fontSize: 13.5,
            }}
          />
        </MotionBox>
          
          <Typography
            component="h1"
            variant="h1"
            sx={{
              fontSize: {
                xs: "clamp(3.2rem, 16vw, 4.8rem)",
                md: "clamp(5.6rem, 8vw, 8.4rem)",
              },
              maxWidth: 920,
              fontWeight: 880,
              lineHeight: 1.08,
            }}
          >
            Beautiful QR codes, instantly.
          </Typography>
          
          <Typography
            sx={{
              mt: 3.2,
              maxWidth: 600,
              color: "text.secondary",
              fontSize: { xs: 16, md: 20 },
              lineHeight: 1.62,
              fontWeight: 500,
            }}
          >
            A cinematic QR studio for polished links, contact cards, WiFi access,
            events, locations and more. Create stunning QR codes with immersive design.
          </Typography>
          
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.6} sx={{ mt: 5 }}>
            <MagneticButton
              href="#studio"
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
              burstIntensity={1.18}
            >
              Open Studio
            </MagneticButton>
            <MagneticButton href="#preview" variant="outlined" burstIntensity={0.72}>
              View gallery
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
                lg: "minmax(0, 1fr) 440px",
              },
              gap: { xs: 2.4, lg: 4 },
              alignItems: "start",
              overflow: "visible",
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

            <Box
              id="preview"
              sx={{
                position: { xs: "relative", lg: "sticky" },
                top: { lg: "96px" },
                alignSelf: "start",
                zIndex: 4,
                minWidth: 0,
                width: "100%",
                maxHeight: { lg: "calc(100svh - 120px)" },
              }}
            >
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
