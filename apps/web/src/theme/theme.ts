import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: {
      main: "#2d6dff",
      light: "#83a8ff",
      dark: "#1747b8",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#111318",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f6f7f9",
      paper: "rgba(255, 255, 255, 0.78)",
    },
    text: {
      primary: "#08090b",
      secondary: "#5d6472",
    },
    divider: "rgba(8, 9, 11, 0.09)",
  },
  shape: {
    borderRadius: 18,
  },
  shadows: [
    "none",
    "0 1px 2px rgba(13, 18, 28, 0.05)",
    "0 8px 22px rgba(13, 18, 28, 0.06)",
    "0 12px 32px rgba(13, 18, 28, 0.08)",
    "0 18px 44px rgba(13, 18, 28, 0.1)",
    "0 24px 60px rgba(13, 18, 28, 0.12)",
    "0 30px 76px rgba(13, 18, 28, 0.14)",
    "0 36px 92px rgba(13, 18, 28, 0.16)",
    "0 42px 108px rgba(13, 18, 28, 0.18)",
    "0 48px 124px rgba(13, 18, 28, 0.2)",
    "0 54px 140px rgba(13, 18, 28, 0.22)",
    "0 60px 156px rgba(13, 18, 28, 0.24)",
    "0 66px 172px rgba(13, 18, 28, 0.26)",
    "0 72px 188px rgba(13, 18, 28, 0.28)",
    "0 78px 204px rgba(13, 18, 28, 0.3)",
    "0 84px 220px rgba(13, 18, 28, 0.32)",
    "0 90px 236px rgba(13, 18, 28, 0.34)",
    "0 96px 252px rgba(13, 18, 28, 0.36)",
    "0 102px 268px rgba(13, 18, 28, 0.38)",
    "0 108px 284px rgba(13, 18, 28, 0.4)",
    "0 114px 300px rgba(13, 18, 28, 0.42)",
    "0 120px 316px rgba(13, 18, 28, 0.44)",
    "0 126px 332px rgba(13, 18, 28, 0.46)",
    "0 132px 348px rgba(13, 18, 28, 0.48)",
    "0 138px 364px rgba(13, 18, 28, 0.5)",
  ],
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: 0,
      lineHeight: 0.95,
    },
    h2: {
      fontWeight: 700,
      letterSpacing: 0,
      lineHeight: 1,
    },
    h3: {
      fontWeight: 680,
      letterSpacing: 0,
    },
    button: {
      fontWeight: 650,
      letterSpacing: 0,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 42,
          borderRadius: 999,
        },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: {
            background: "linear-gradient(135deg, #08090b 0%, #2d6dff 100%)",
          },
        },
      ],
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backdropFilter: "blur(24px)",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          background: "rgba(255, 255, 255, 0.78)",
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          textTransform: "none",
          fontWeight: 650,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
        },
      },
    },
  },
});
