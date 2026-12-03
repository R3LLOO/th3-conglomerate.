"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FOCUS_AREAS } from "@/lib/constants";
import { createGymLog } from "@/app/actions/hub";

export function GymCheckInForm() {
  const [focusArea, setFocusArea] = useState<string>(FOCUS_AREAS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      setError(null);
      const result = await createGymLog({ focusArea, notes });
      if (result.error) {
        setError(result.error);
        return;
      }
      setNotes("");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4"
    >
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <div className="space-y-1.5">
          <Label htmlFor="focusArea">Training</Label>
          <select
            id="focusArea"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            className="h-9 w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 text-sm"
          >
            {FOCUS_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="gymNotes">Notes (optional)</Label>
          <Textarea
            id="gymNotes"
            rows={2}
            maxLength={280}
            placeholder="Bench PR, 100 kg"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={saving}
          className="bg-amber-400 text-neutral-950 hover:bg-amber-300"
        >
          {saving ? "Checking in..." : "Check in"}
        </Button>
        {error ? (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}