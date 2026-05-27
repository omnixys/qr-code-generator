export const CINEMATIC_BURST_EVENT = "qr-studio:cinematic-burst";

export interface CinematicBurstDetail {
  x: number;
  y: number;
  intensity: number;
}

export function emitCinematicBurst(
  source?: Pick<MouseEvent | PointerEvent, "clientX" | "clientY">,
  intensity = 1,
) {
  if (typeof window === "undefined") {
    return;
  }

  const detail: CinematicBurstDetail = {
    x: source?.clientX ?? window.innerWidth / 2,
    y: source?.clientY ?? window.innerHeight / 2,
    intensity,
  };

  window.dispatchEvent(new CustomEvent(CINEMATIC_BURST_EVENT, { detail }));
}
