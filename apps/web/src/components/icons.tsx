import type { SvgIconProps } from "@mui/material";
import { SvgIcon } from "@mui/material";

export function SparkIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M12 2 9.4 8.9 2 12l7.4 3.1L12 22l2.6-6.9L22 12l-7.4-3.1L12 2Zm0 5.9 1 2.7 2.7 1.4-2.7 1.4-1 2.7-1-2.7L8.3 12l2.7-1.4 1-2.7Z" />
    </SvgIcon>
  );
}

export function GridIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />
    </SvgIcon>
  );
}

export function PulseIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M3 12h4l2.2-7 4.2 14 2.3-7H21v2h-3.9l-3.8 8.7L9.1 9.4 8.5 14H3v-2Z" />
    </SvgIcon>
  );
}

export function ShieldIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M12 2 20 5.5v6.1c0 5-3.4 8.8-8 10.4-4.6-1.6-8-5.4-8-10.4V5.5L12 2Zm0 2.2L6 6.8v4.8c0 3.9 2.5 6.8 6 8.2 3.5-1.4 6-4.3 6-8.2V6.8l-6-2.6Zm4.1 5.2-5 5-2.4-2.4 1.4-1.4 1 1 3.6-3.6 1.4 1.4Z" />
    </SvgIcon>
  );
}

export function ExportIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M11 3h2v9.2l3.4-3.4 1.4 1.4L12 16l-5.8-5.8 1.4-1.4 3.4 3.4V3ZM5 19h14v-4h2v6H3v-6h2v4Z" />
    </SvgIcon>
  );
}

export function SearchIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M10.5 4a6.5 6.5 0 0 1 5.17 10.44l4.45 4.44-1.42 1.42-4.44-4.45A6.5 6.5 0 1 1 10.5 4Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
    </SvgIcon>
  );
}

export function CommandIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M8 4a4 4 0 0 1 4 4v1h-2V8a2 2 0 1 0-2 2h1v2H8a4 4 0 1 1 0-8Zm7 6h1a2 2 0 1 0-2-2v1h-2V8a4 4 0 1 1 4 4h-1v-2ZM8 14h1v2H8a2 2 0 1 0 2 2v-1h2v1a4 4 0 1 1-4-4Zm6 2v1a2 2 0 1 0 2-2h-1v-2h1a4 4 0 1 1-4 4v-1h2Zm-4-4h4v4h-4v-4Z" />
    </SvgIcon>
  );
}
