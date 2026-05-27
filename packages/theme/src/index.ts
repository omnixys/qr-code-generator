import { alpha, createTheme } from "@mui/material/styles";

export const auricTokens = {
  color: {
    ink: "#0c0c10",
    graphite: "#17171f",
    porcelain: "#fffaf1",
    pearl: "#f7f2e8",
    gold: "#c8a45d",
    copper: "#b66a3c",
    jade: "#0fae96",
    cobalt: "#4568dc",
    rose: "#d65076",
    mist: "#dce4ee",
  },
  radius: {
    xs: 4,
    sm: 8,
    md: 14,
    lg: 24,
    xl: 36,
  },
  motion: {
    quick: 0.16,
    standard: 0.34,
    editorial: 0.72,
    ease: [0.16, 1, 0.3, 1],
  },
  shadow: {
    halo: "0 0 0 1px rgba(255,255,255,0.08), 0 32px 120px rgba(0,0,0,0.34)",
    lift: "0 18px 60px rgba(12, 12, 16, 0.18)",
    inset: "inset 0 1px 0 rgba(255,255,255,0.18)",
  },
} as const;

export const auricTheme = createTheme({
  cssVariables: true,
  palette: {
    mode: "dark",
    primary: {
      main: auricTokens.color.gold,
      light: "#f1d08a",
      dark: "#8f6c2f",
      contrastText: auricTokens.color.ink,
    },
    secondary: {
      main: auricTokens.color.jade,
      light: "#5df7dc",
      dark: "#047866",
      contrastText: auricTokens.color.ink,
    },
    error: {
      main: auricTokens.color.rose,
    },
    info: {
      main: auricTokens.color.cobalt,
    },
    background: {
      default: auricTokens.color.ink,
      paper: auricTokens.color.graphite,
    },
    text: {
      primary: "#fffdfa",
      secondary: alpha("#fffdfa", 0.68),
    },
    divider: alpha("#fffdfa", 0.12),
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: "clamp(3rem, 8vw, 8.5rem)",
      lineHeight: 0.88,
      letterSpacing: 0,
      fontWeight: 740,
    },
    h2: {
      fontSize: "clamp(2.4rem, 5vw, 5rem)",
      lineHeight: 0.94,
      letterSpacing: 0,
      fontWeight: 720,
    },
    h3: {
      fontSize: "clamp(1.8rem, 3vw, 3rem)",
      lineHeight: 1,
      letterSpacing: 0,
      fontWeight: 680,
    },
    h4: {
      fontSize: "1.5rem",
      lineHeight: 1.16,
      letterSpacing: 0,
      fontWeight: 680,
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.7,
      letterSpacing: 0,
    },
    body2: {
      fontSize: "0.9rem",
      lineHeight: 1.55,
      letterSpacing: 0,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: 0,
    },
  },
  shape: {
    borderRadius: auricTokens.radius.sm,
  },
  shadows: [
    "none",
    auricTokens.shadow.lift,
    auricTokens.shadow.lift,
    auricTokens.shadow.lift,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
    auricTokens.shadow.halo,
  ],
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 999,
          minHeight: 44,
          paddingInline: 20,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          borderColor: alpha("#fffdfa", 0.16),
          background: alpha("#fffdfa", 0.06),
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        thumb: {
          width: 18,
          height: 18,
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          borderRadius: 999,
        },
      },
    },
  },
});

export const glassSurface = {
  background: "rgba(255, 253, 250, 0.075)",
  border: "1px solid rgba(255, 253, 250, 0.12)",
  boxShadow: auricTokens.shadow.halo,
  backdropFilter: "blur(28px)",
} as const;

export const lightGlassSurface = {
  background: "rgba(255, 250, 241, 0.8)",
  border: "1px solid rgba(12, 12, 16, 0.08)",
  boxShadow: "0 24px 80px rgba(12, 12, 16, 0.16)",
  backdropFilter: "blur(24px)",
} as const;
