export const HUB_TIME_ZONE = "Africa/Johannesburg";

export const FOCUS_AREAS = [
  "Push",
  "Pull",
  "Legs",
  "Upper body",
  "Lower body",
  "Full body",
  "Cardio",
  "Rest day",
] as const;

export const VIBES = [
  "Chilling",
  "Locked in",
  "Rest day",
  "Sore",
  "Bulking",
  "Cutting",
] as const;

export const RSVP_STATUSES = ["in", "maybe", "out"] as const;

// Dates are formatted on the server in one fixed time zone,
// so every friend sees the same time.
export function formatHubDate(iso: string): string {
  return new Intl.DateTimeFormat("en-ZA", {
    timeZone: HUB_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

// as const turns each list into a fixed set of exact values, so TypeScript and zod can check that a value is one of them