export const MAX_RECORDING_SECONDS = 120;
export const MAX_RECORDING_BYTES = 45 * 1024 * 1024;
export const START_COUNTDOWN_SECONDS = 3;
export const PERSONAL_WEEKLY_REQUESTS = 5;
export const TEAM_WEEKLY_REQUESTS = 25;

export function recordingTime(seconds: number) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(value / 60).toString().padStart(2, "0")}:${(value % 60).toString().padStart(2, "0")}`;
}

export function recordingMimeType() {
  return ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"]
    .find((type) => MediaRecorder.isTypeSupported(type));
}

export function captureError(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Screen and microphone permission are needed. Try again and allow both to record your explanation.";
  }
  if (name === "NotFoundError") return "No microphone was found. Connect one and try again.";
  if (name === "NotReadableError") return "Your screen or microphone could not be opened. Check the browser and system permissions, then try again.";
  return "The recording could not be started. Try again in desktop Chrome or Edge.";
}
