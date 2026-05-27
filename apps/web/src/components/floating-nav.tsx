"use client";

import { AppBar, Box, Button, IconButton, Stack as MuiStack, Tooltip, Typography } from "@mui/material";
import { glassSurface } from "@qr/theme";
import Link from "next/link";
import type { ReactElement } from "react";
import { CommandIcon, GridIcon, SearchIcon, SparkIcon } from "./icons";

type FloatingNavProps = {
  elevated?: boolean;
  onCommand?: () => void;
};

const Stack = MuiStack as unknown as (props: Record<string, unknown>) => ReactElement;

export function FloatingNav({ elevated, onCommand }: FloatingNavProps) {
  return (
    <AppBar
      elevation={0}
      position="fixed"
      sx={{
        top: 16,
        left: "50%",
        width: "min(1120px, calc(100% - 24px))",
        transform: "translateX(-50%)",
        borderRadius: 999,
        color: elevated ? "#17171f" : "#fffdfa",
        ...glassSurface,
        background: elevated ? "rgba(255,250,241,0.78)" : glassSurface.background,
        zIndex: 30,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ minHeight: 62, px: { xs: 1, md: 1.5 } }}
      >
        <Button component={Link} href="/" startIcon={<SparkIcon />} sx={{ color: "inherit", px: 1.5 }}>
          <Typography component="span" sx={{ fontWeight: 850 }}>
            Auric
          </Typography>
        </Button>
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          sx={{ display: { xs: "none", md: "flex" } }}
        >
          {["Studio", "Campaigns", "Analytics", "Security", "Developers"].map((item) => (
            <Button key={item} href={`#${item.toLowerCase()}`} sx={{ color: "inherit", opacity: 0.84 }}>
              {item}
            </Button>
          ))}
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Tooltip title="Global search">
            <IconButton aria-label="Global search" sx={{ color: "inherit" }}>
              <SearchIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Command palette">
            <IconButton aria-label="Open command palette" onClick={onCommand} sx={{ color: "inherit" }}>
              <CommandIcon />
            </IconButton>
          </Tooltip>
          <Button
            href="#studio"
            variant="contained"
            startIcon={<GridIcon />}
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              bgcolor: elevated ? "#17171f" : "#fffdfa",
              color: elevated ? "#fffdfa" : "#17171f",
              "&:hover": { bgcolor: elevated ? "#2a2a34" : "#f3dfb1" },
            }}
          >
            Open Studio
          </Button>
        </Stack>
      </Stack>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          borderRadius: 999,
          pointerEvents: "none",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18)",
        }}
      />
    </AppBar>
  );
}
