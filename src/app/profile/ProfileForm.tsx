"use client";

import { useState, useTransition } from "react";
import { AvatarCustomizer } from "@/components/AvatarCustomizer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/app/actions/profile";
import { VIBES } from "@/lib/constants";
import type { AvatarConfig } from "@/lib/avatar";

export function ProfileForm({
  initialName,
  initialVibe,
  initialAvatar,
}: {
  initialName: string;
  initialVibe: string;
  initialAvatar: AvatarConfig;
}) {
  const [displayName, setDisplayName] = useState(initialName);
  const [vibeStatus, setVibeStatus] = useState(initialVibe);
  const [error, setError] = useState<string | null>(null);
  const [saving, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="displayName">Name</Label>
          <Input
            id="displayName"
            maxLength={30}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vibe">Vibe</Label>
          <select
            id="vibe"
            value={vibeStatus}
            onChange={(e) => setVibeStatus(e.target.value)}
            className="h-9 w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 text-sm"
          >
            {VIBES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <AvatarCustomizer
        initialConfig={initialAvatar}
        saving={saving}
        saveLabel="Save profile"
        onSave={(avatarConfig) =>
          startTransition(async () => {
            setError(null);
            const result = await updateProfile({ displayName, vibeStatus, avatarConfig });
            if (result?.error) setError(result.error);
          })
        }
      />

      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}