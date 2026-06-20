"use client";

import { Button } from "@/components/ui/Button";
import { ProgressRing } from "./ProgressRing";
import { BreakControls } from "./BreakControls";
import { AddTimeControls } from "./AddTimeControls";
import { formatTime } from "@/lib/timer";

// The active study session view: progress ring + countdown + break / add-time
// controls. `onCancel` abandons the session without a reward.
export function TaskTimer({
  taskName,
  studyRemaining,
  breakRemaining,
  isOnBreak,
  progress,
  onAddMinutes,
  onTakeBreak,
  onEndBreak,
  onCancel,
}: {
  taskName: string;
  studyRemaining: number;
  breakRemaining: number;
  isOnBreak: boolean;
  progress: number;
  onAddMinutes: (m: number) => void;
  onTakeBreak: (m: number) => void;
  onEndBreak: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-border bg-surface p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        Now studying
      </p>
      <h2 className="mt-1 max-w-full truncate text-center text-lg font-bold text-foreground">
        {taskName}
      </h2>

      <div className="my-6">
        <ProgressRing progress={progress}>
          <span className="font-pixel text-3xl text-accent-strong">
            {formatTime(studyRemaining)}
          </span>
          <span className="mt-2 text-xs text-muted">
            {isOnBreak ? "paused" : "remaining"}
          </span>
        </ProgressRing>
      </div>

      <div className="w-full space-y-4">
        <div className="flex justify-center">
          <BreakControls
            isOnBreak={isOnBreak}
            breakRemaining={breakRemaining}
            onTakeBreak={onTakeBreak}
            onEndBreak={onEndBreak}
          />
        </div>

        {!isOnBreak && <AddTimeControls onAdd={onAddMinutes} />}

        <div className="flex justify-center pt-2">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            End session early
          </Button>
        </div>
      </div>
    </div>
  );
}
