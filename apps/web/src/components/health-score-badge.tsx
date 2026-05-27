import { Chip } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { createElement } from "react";
import { ShieldIcon } from "./icons";

export function HealthScoreBadge({ score }: { score: number }) {
  const theme = useTheme();

  return createElement(Chip, {
    icon: createElement(ShieldIcon),
    label: `${score}/100`,
    "aria-label": `QR health score ${score} out of 100`,
    sx: { bgcolor: alpha(theme.palette.success.main, 0.12), color: "#0b6f43" },
  });
}
