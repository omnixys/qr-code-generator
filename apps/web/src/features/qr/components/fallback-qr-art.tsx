"use client";

import Box from "@mui/material/Box";
import { useMemo } from "react";
import { useQrStudioStore } from "../store";

export function FallbackQrArt() {
  const design = useQrStudioStore((state) => state.design);
  const cells = useMemo(
    () =>
      Array.from({ length: 21 * 21 }, (_, index) => {
        const x = index % 21;
        const y = Math.floor(index / 21);
        const inEye =
          (x < 7 && y < 7) ||
          (x > 13 && y < 7) ||
          (x < 7 && y > 13);
        const hash = (x * 17 + y * 29 + x * y * 7) % 11;
        return inEye || hash < 4;
      }),
    [],
  );

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: "min(76vw, 520px)",
        aspectRatio: "1 / 1",
        display: "grid",
        gridTemplateColumns: "repeat(21, 1fr)",
        gap: "2.5%",
        p: "3%",
        borderRadius: "9%",
        background: "rgba(255,255,255,0.46)",
        border: "1px solid rgba(255,255,255,0.5)",
        boxShadow: "0 48px 160px rgba(8,9,11,0.18)",
      }}
    >
      {cells.map((active, index) => (
        <Box
          // The index is stable because the decorative matrix is static.
          key={index}
          sx={{
            borderRadius: design.dotStyle === "square" ? "16%" : "42%",
            background: active
              ? `linear-gradient(135deg, ${design.gradientFrom}, ${design.gradientTo})`
              : "transparent",
          }}
        />
      ))}
    </Box>
  );
}
