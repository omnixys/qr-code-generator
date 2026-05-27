import { ThemeProvider } from "@mui/material";
import { auricTheme } from "@qr/theme";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { HealthScoreBadge } from "./health-score-badge";

describe("HealthScoreBadge", () => {
  it("renders an accessible QR health score", () => {
    render(
      createElement(
        ThemeProvider,
        { theme: auricTheme },
        createElement(HealthScoreBadge, {
          score: 98,
        }),
      ),
    );

    expect(screen.getByLabelText("QR health score 98 out of 100")).toBeInTheDocument();
    expect(screen.getByText("98/100")).toBeVisible();
  });
});
