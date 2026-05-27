"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";

interface ColorControlProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const fullHexColor = /^#[0-9a-f]{6}$/i;
const looseHexColor = /^#?[0-9a-f]{6}$/i;

export function ColorControl({ label, value, onChange, disabled }: ColorControlProps) {
  const [draft, setDraft] = useState(value);
  const isInvalid = Boolean(draft) && !looseHexColor.test(draft);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const updateHex = (nextValue: string) => {
    setDraft(nextValue);

    if (!looseHexColor.test(nextValue)) {
      return;
    }

    onChange(nextValue.startsWith("#") ? nextValue : `#${nextValue}`);
  };

  return (
    <Stack spacing={1}>
      <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 650 }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
        <Box
          component="input"
          aria-label={label}
          type="color"
          disabled={disabled}
          value={fullHexColor.test(value) ? value : "#000000"}
          onChange={(event) => updateHex(event.target.value)}
          sx={{
            width: 46,
            height: 46,
            p: 0.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "14px",
            background: "rgba(255,255,255,0.72)",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.44 : 1,
          }}
        />
        <TextField
          aria-label={`${label} hex value`}
          value={draft}
          disabled={disabled}
          error={!disabled && isInvalid}
          helperText={!disabled && isInvalid ? "Use #RRGGBB." : " "}
          onBlur={() => {
            if (!looseHexColor.test(draft)) {
              setDraft(value);
            }
          }}
          onChange={(event) => updateHex(event.target.value)}
          size="small"
          fullWidth
          slotProps={{
            htmlInput: {
              maxLength: 7,
              spellCheck: false,
            },
          }}
        />
      </Stack>
    </Stack>
  );
}
