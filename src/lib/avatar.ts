import { createAvatar } from "@dicebear/core";
import * as avataaars from "@dicebear/avataaars";
import { z } from "zod";

export type Option = { label: string; value: string };

export const TOP_OPTIONS: Option[] = [
  { label: "Short hair", value: "shortFlat" },
  { label: "Short waves", value: "shortWaved" },
  { label: "Curly hair", value: "curly" },
  { label: "Bun", value: "bun" },
  { label: "Dreads", value: "dreads" },
  { label: "Afro", value: "fro" },
  { label: "Beanie", value: "winterHat02" },
  { label: "No hair", value: "none" },
];

export const CLOTHING_OPTIONS: Option[] = [
  { label: "Hoodie", value: "hoodie" },
  { label: "Crewneck", value: "shirtCrewNeck" },
  { label: "Scoop tee", value: "shirtScoopNeck" },
  { label: "V-neck", value: "shirtVNeck" },
  { label: "Graphic tee", value: "graphicShirt" },
  { label: "Blazer", value: "blazerAndShirt" },
];

export const SKIN_OPTIONS: Option[] = [
  { label: "Light", value: "ffdbb4" },
  { label: "Warm tan", value: "edb98a" },
  { label: "Golden", value: "d08b5b" },
  { label: "Rich brown", value: "ae5d29" },
  { label: "Deep", value: "614335" },
];

export const MOUTH_OPTIONS: Option[] = [
  { label: "Smile", value: "smile" },
  { label: "Grin", value: "twinkle" },
  { label: "Neutral", value: "default" },
  { label: "Serious", value: "serious" },
  { label: "Concerned", value: "concerned" },
];

export const GLASSES_OPTIONS: Option[] = [
  { label: "None", value: "none" },
  { label: "Round", value: "round" },
  { label: "Kurt", value: "kurt" },
  { label: "Wayfarers", value: "wayfarers" },
  { label: "Sunglasses", value: "sunglasses" },
  { label: "Prescription", value: "prescription01" },
];

export type AvatarConfig = {
  seed: string;
  top: string;
  clothing: string;
  skinColor: string;
  mouth: string;
  glasses: string;
};

export const DEFAULT_AVATAR: AvatarConfig = {
  seed: "th3-conglomerate",
  top: "shortFlat",
  clothing: "hoodie",
  skinColor: "d08b5b",
  mouth: "smile",
  glasses: "none",
};

// A zod rule that only accepts a value from one of the lists above.
const oneOf = (options: Option[]) =>
  z
    .string()
    .refine((v) => options.some((o) => o.value === v), "Invalid option");

export const avatarConfigSchema = z.object({
  seed: z
    .string()
    .trim()
    .min(1, "Seed can't be empty.")
    .max(40, "Seed is too long.")
    .regex(/^[a-zA-Z0-9-]+$/, "Seed: letters, numbers and dashes only."),
  top: oneOf(TOP_OPTIONS),
  clothing: oneOf(CLOTHING_OPTIONS),
  skinColor: oneOf(SKIN_OPTIONS),
  mouth: oneOf(MOUTH_OPTIONS),
  glasses: oneOf(GLASSES_OPTIONS),
});

// Turns whatever is in the database into a safe config.
// Anything broken or old falls back to the default avatar.
export function parseAvatarConfig(raw: unknown): AvatarConfig {
  const result = avatarConfigSchema.safeParse(raw);
  return result.success ? result.data : DEFAULT_AVATAR;
}

export function renderAvatarSvg(config: AvatarConfig): string {
  const noHair = config.top === "none";
  const noGlasses = config.glasses === "none";

  return createAvatar(avataaars, {
    seed: config.seed,
    top: noHair ? undefined : [config.top as never],
    topProbability: noHair ? 0 : 100,
    clothing: [config.clothing as never],
    skinColor: [config.skinColor],
    mouth: [config.mouth as never],
    accessories: noGlasses ? undefined : [config.glasses as never],
    accessoriesProbability: noGlasses ? 0 : 100,
  }).toString();
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function randomAvatar(): AvatarConfig {
  return {
    seed: `crew-${Math.random().toString(36).slice(2, 8)}`,
    top: pick(TOP_OPTIONS).value,
    clothing: pick(CLOTHING_OPTIONS).value,
    skinColor: pick(SKIN_OPTIONS).value,
    mouth: pick(MOUTH_OPTIONS).value,
    glasses: pick(GLASSES_OPTIONS).value,
  };
}

// The seed is any word. DiceBear uses it to pick the traits you don't choose (eyes, eyebrows, beard), so the same
// seed always draws the same face. as never tells TypeScript to accept our string for DiceBear's strict option types; zod has already checked the value is allowed

