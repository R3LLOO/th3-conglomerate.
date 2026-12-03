"use client";

import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarImage } from "@/components/AvatarImage";
import type { AvatarConfig } from "@/lib/avatar";

export function LiftingAvatarCard({
  displayName,
  vibeStatus,
  focusArea,
  notes,
  timeLabel,
  avatarConfig,
}: {
  displayName: string;
  vibeStatus: string;
  focusArea: string;
  notes: string;
  timeLabel: string;
  avatarConfig: AvatarConfig;
}) {
  const isLifting = focusArea !== "Rest day";
  const loop = { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <Card className="border-neutral-800 bg-neutral-950 text-neutral-100">
      <CardContent className="flex flex-col items-center p-5 text-center">
        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-800/80 bg-neutral-900/70">
          {/* Character bobs up and down */}
          <motion.div
            animate={isLifting ? { y: [0, -6, 0], scale: [1, 1.02, 1] } : { y: 0, scale: 1 }}
            transition={loop}
            className="rounded-full border-2 border-amber-400/40"
          >
            <AvatarImage config={avatarConfig} size={112} />
          </motion.div>

          {/* Barbell rises and falls */}
          {isLifting ? (
            <motion.div
              animate={{ y: [6, -18, 6] }}
              transition={loop}
              className="pointer-events-none absolute bottom-3 flex items-center"
              aria-hidden="true"
            >
              <div className="h-9 w-2 rounded-sm bg-neutral-300" />
              <div className="ml-0.5 h-7 w-1.5 rounded-sm bg-amber-400" />
              <div className="h-1.5 w-28 bg-neutral-400" />
              <div className="mr-0.5 h-7 w-1.5 rounded-sm bg-amber-400" />
              <div className="h-9 w-2 rounded-sm bg-neutral-300" />
            </motion.div>
          ) : null}
        </div>

        <div className="mt-4 w-full space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-neutral-100">{displayName}</h3>
            <span className="rounded-full border border-neutral-800 bg-neutral-900 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
              {vibeStatus}
            </span>
          </div>
          <p className="text-left text-sm font-medium text-neutral-300">
            Training: <span className="text-amber-400">{focusArea}</span>
          </p>
          {notes ? (
            <p className="line-clamp-2 text-left text-xs text-neutral-400">{notes}</p>
          ) : null}
          <p className="text-left font-mono text-[11px] text-neutral-500">{timeLabel}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// On a "Rest day" check-in, the avatar sits still and the barbell disappears