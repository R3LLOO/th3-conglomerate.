import type { AvatarConfig } from "./avatar";

export type Member = {
  id: string;
  displayName: string;
  vibeStatus: string;
  avatar: AvatarConfig;
};

export type RsvpStatus = "in" | "maybe" | "out";