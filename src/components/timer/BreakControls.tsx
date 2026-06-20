"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatTime } from "@/lib/timer";
import { BREAK_OPTIONS } from "@/lib/types";

// Renders either the "Take Break" picker or, when a break is running, the
// break countdown overlay with an option to end it early.
export function BreakControls({
  isOnBreak,
  breakRemaining,
  onTakeBreak,
  onEndBreak,
}: {
  isOnBreak: boolean;
  breakRemaining: number;
  onTakeBreak: (minutes: number) => void;
  onEndBreak: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (isOnBreak) {
    return (
      <div className="rounded-2xl border border-peach bg-peach/20 p-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          On a break — study paused
        </p>
        <p className="mt-1 font-pixel text-2xl text-foreground">
          {formatTime(breakRemaining)}
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-3"
          onClick={onEndBreak}
        >
          End break &amp; resume
        </Button>
      </div>
    );
  }

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Take a break
      </Button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-semibold text-muted">Break length</span>
      <div className="flex gap-2">
        {BREAK_OPTIONS.map((m) => (
          <Button
            key={m}
            variant="secondary"
            size="sm"
            onClick={() => {
              onTakeBreak(m);
              setOpen(false);
            }}
          >
            {m} min
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
