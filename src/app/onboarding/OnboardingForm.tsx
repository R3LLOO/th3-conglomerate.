"use client";

import { useState, useTransition } from "react";
import { AvatarCustomizer } from "@/components/AvatarCustomizer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProfile } from "@/app/actions/profile";

export function OnboardingForm() {
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="displayName">Your name in the hub</Label>
        <Input
          id="displayName"
          maxLength={30}
          placeholder="e.g. Thabo"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </div>

      <AvatarCustomizer
        saving={saving}
        saveLabel="Enter the hub"
        onSave={(avatarConfig) =>
          startTransition(async () => {
            setError(null);
            const result = await createProfile({ displayName, avatarConfig });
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

// useTransition gives you a saving flag that stays true while the Server Action runs, so the button shows "Saving..."