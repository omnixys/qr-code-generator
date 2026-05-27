"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { useEffect } from "react";
import {
  Controller,
  FormProvider,
  type FieldPath,
  useForm,
  useFormContext,
} from "react-hook-form";
import { defaultFormValues } from "../defaults";
import { qrFormSchema } from "../schema";
import { useQrStudioStore } from "../store";
import type { QRFormValues, QrType } from "../types";
import { qrTypes, wifiEncryptionTypes } from "../types";

function fieldError(
  errors: ReturnType<typeof useFormContext<QRFormValues>>["formState"]["errors"],
  name: keyof QRFormValues,
) {
  const error = errors[name];
  return typeof error?.message === "string" ? error.message : "";
}

interface StudioTextFieldProps {
  name: FieldPath<QRFormValues>;
  label: string;
  type?: string;
  multiline?: boolean;
  rows?: number;
}

function StudioTextField({
  name,
  label,
  type = "text",
  multiline,
  rows,
}: StudioTextFieldProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<QRFormValues>();
  const message = fieldError(errors, name as keyof QRFormValues);

  return (
    <TextField
      {...register(name)}
      type={type}
      label={label}
      error={Boolean(message)}
      helperText={message || " "}
      multiline={multiline}
      rows={rows}
      fullWidth
      slotProps={type === "datetime-local" ? { inputLabel: { shrink: true } } : undefined}
    />
  );
}

function FieldGrid({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
        },
        gap: 2,
      }}
    >
      {children}
    </Box>
  );
}

function DynamicFields() {
  const type = useQrStudioStore((state) => state.formValues.type);
  const { control } = useFormContext<QRFormValues>();

  if (type === "url") {
    return <StudioTextField name="url" label="Destination URL" />;
  }

  if (type === "text") {
    return <StudioTextField name="text" label="Text" multiline rows={5} />;
  }

  if (type === "email") {
    return (
      <Stack spacing={2}>
        <StudioTextField name="email" label="Email address" />
        <FieldGrid>
          <StudioTextField name="emailSubject" label="Subject" />
          <StudioTextField name="emailBody" label="Message" />
        </FieldGrid>
      </Stack>
    );
  }

  if (type === "phone") {
    return <StudioTextField name="phone" label="Phone number" />;
  }

  if (type === "sms") {
    return (
      <Stack spacing={2}>
        <StudioTextField name="smsPhone" label="Phone number" />
        <StudioTextField name="smsMessage" label="Message" multiline rows={3} />
      </Stack>
    );
  }

  if (type === "whatsapp") {
    return (
      <Stack spacing={2}>
        <StudioTextField name="whatsappPhone" label="Phone number" />
        <StudioTextField name="whatsappMessage" label="Message" multiline rows={3} />
      </Stack>
    );
  }

  if (type === "wifi") {
    return (
      <Stack spacing={2}>
        <FieldGrid>
          <StudioTextField name="ssid" label="Network name" />
          <StudioTextField name="wifiPassword" label="Password" />
        </FieldGrid>
        <FieldGrid>
          <Controller
            name="wifiEncryption"
            control={control}
            render={({ field }) => (
              <TextField select label="Encryption" fullWidth {...field}>
                {wifiEncryptionTypes.map((encryption) => (
                  <MenuItem key={encryption} value={encryption}>
                    {encryption === "nopass" ? "No password" : encryption}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="wifiHidden"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                sx={{
                  minHeight: 56,
                  px: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: "14px",
                  background: "rgba(255,255,255,0.66)",
                  m: 0,
                }}
                control={
                  <Switch
                    checked={field.value}
                    onChange={(event) => field.onChange(event.target.checked)}
                    slotProps={{ input: { "aria-label": "Hidden network" } }}
                  />
                }
                label="Hidden network"
              />
            )}
          />
        </FieldGrid>
      </Stack>
    );
  }

  if (type === "vcard") {
    return (
      <Stack spacing={2}>
        <FieldGrid>
          <StudioTextField name="firstName" label="First name" />
          <StudioTextField name="lastName" label="Last name" />
        </FieldGrid>
        <StudioTextField name="organization" label="Organization" />
        <FieldGrid>
          <StudioTextField name="vcardPhone" label="Phone" />
          <StudioTextField name="vcardEmail" label="Email" />
        </FieldGrid>
        <StudioTextField name="vcardWebsite" label="Website" />
      </Stack>
    );
  }

  if (type === "event") {
    return (
      <Stack spacing={2}>
        <StudioTextField name="eventTitle" label="Title" />
        <FieldGrid>
          <StudioTextField name="eventStartsAt" label="Starts" type="datetime-local" />
          <StudioTextField name="eventEndsAt" label="Ends" type="datetime-local" />
        </FieldGrid>
        <StudioTextField name="eventLocation" label="Location" />
        <StudioTextField name="eventDescription" label="Description" multiline rows={3} />
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <FieldGrid>
        <StudioTextField name="latitude" label="Latitude" />
        <StudioTextField name="longitude" label="Longitude" />
      </FieldGrid>
      <StudioTextField name="locationLabel" label="Label" />
    </Stack>
  );
}

export function QrContentForm() {
  const formValues = useQrStudioStore((state) => state.formValues);
  const setFormValues = useQrStudioStore((state) => state.setFormValues);
  const setType = useQrStudioStore((state) => state.setType);
  const methods = useForm<QRFormValues>({
    defaultValues: formValues,
    mode: "onChange",
    resolver: zodResolver(qrFormSchema),
  });

  const selectedType = methods.watch("type");

  useEffect(() => {
    const subscription = methods.watch((values) => {
      setFormValues({
        ...defaultFormValues,
        ...values,
      } as QRFormValues);
    });

    return () => subscription.unsubscribe();
  }, [methods, setFormValues]);

  const handleTypeChange = (_event: React.MouseEvent<HTMLElement>, value: QrType | null) => {
    if (!value) {
      return;
    }

    methods.setValue("type", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    setType(value);
  };

  return (
    <FormProvider {...methods}>
      <Stack spacing={2.4}>
        <Stack spacing={1}>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
            QR Type
          </Typography>
          <ToggleButtonGroup
            exclusive
            value={selectedType}
            onChange={handleTypeChange}
            aria-label="QR type"
            sx={{
              display: "flex",
              gap: 1,
              overflowX: "auto",
              pb: 0.5,
              mx: -0.25,
              px: 0.25,
              "& .MuiToggleButtonGroup-grouped": {
                border: "1px solid",
                borderColor: "divider",
                px: 2,
                flex: "0 0 auto",
              },
            }}
          >
            {qrTypes.map((type) => (
              <ToggleButton key={type.value} value={type.value} aria-label={type.label}>
                {type.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
        <DynamicFields />
      </Stack>
    </FormProvider>
  );
}
