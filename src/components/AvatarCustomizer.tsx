"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarImage } from "@/components/AvatarImage";
import {
  CLOTHING_OPTIONS,
  DEFAULT_AVATAR,
  GLASSES_OPTIONS,
  MOUTH_OPTIONS,
  SKIN_OPTIONS,
  TOP_OPTIONS,
  randomAvatar,
  type AvatarConfig,
  type Option,
} from "@/lib/avatar";

const fieldClass =
  "w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:border-amber-400 focus:outline-none";
const labelClass = "text-xs font-medium uppercase tracking-wider text-neutral-400";

function Picker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelClass}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldClass}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AvatarCustomizer({
  initialConfig = DEFAULT_AVATAR,
  onSave,
  saving = false,
  saveLabel = "Save character",
}: {
  initialConfig?: AvatarConfig;
  onSave: (config: AvatarConfig) => void;
  saving?: boolean;
  saveLabel?: string;
}) {
  const [config, setConfig] = useState<AvatarConfig>(initialConfig);

  // Returns a function that updates one field of the config.
  const update = (key: keyof AvatarConfig) => (value: string) =>
    setConfig((prev) => ({ ...prev, [key]: value }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSave(config);
  }

  return (
    <Card className="border-neutral-800 bg-neutral-950 text-neutral-100">
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight">
          Design your character
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="grid gap-6 md:grid-cols-[200px_1fr]"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-2">
              <AvatarImage config={config} size={144} className="rounded-xl" />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfig(randomAvatar())}
            >
              Randomize
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className={labelClass}>Character seed</span>
              <input
                type="text"
                maxLength={40}
                value={config.seed}
                onChange={(e) =>
                  update("seed")(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))
                }
                className={fieldClass}
              />
            </label>
            <Picker label="Hair / headwear" value={config.top} options={TOP_OPTIONS} onChange={update("top")} />
            <Picker label="Outfit" value={config.clothing} options={CLOTHING_OPTIONS} onChange={update("clothing")} />
            <Picker label="Skin tone" value={config.skinColor} options={SKIN_OPTIONS} onChange={update("skinColor")} />
            <Picker label="Expression" value={config.mouth} options={MOUTH_OPTIONS} onChange={update("mouth")} />
            <Picker label="Eyewear" value={config.glasses} options={GLASSES_OPTIONS} onChange={update("glasses")} />

            <div className="pt-2 sm:col-span-2">
              <Button
                type="submit"
                disabled={saving}
                className="bg-amber-400 font-medium text-neutral-950 hover:bg-amber-300"
              >
                {saving ? "Saving..." : saveLabel}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// The seed input removes any character that isn't a letter, number, or dash as you type, so it always passes the server check