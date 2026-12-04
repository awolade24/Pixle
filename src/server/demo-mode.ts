export function isDemoMode() {
  return process.env.DEMO_MODE?.toLowerCase() === "true";
}
