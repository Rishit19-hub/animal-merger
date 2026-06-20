"use client";

import type { Task } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { formatMinutes } from "@/lib/timer";

// Tasks created with "Save for later" (status = pending), each startable.
export function SavedTasks({
  tasks,
  disabled,
  onStart,
  onDelete,
}: {
  tasks: Task[];
  disabled: boolean;
  onStart: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const pending = tasks.filter((t) => t.status === "pending");
  if (pending.length === 0) return null;

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="font-pixel text-sm text-accent-strong">Saved tasks</h2>
      <div className="mt-4 space-y-2">
        {pending.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-surface-alt px-4 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {t.name}
              </p>
              <p className="text-xs text-muted">
                {formatMinutes(t.planned_minutes)}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="sm" disabled={disabled} onClick={() => onStart(t)}>
                Start
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Delete task"
                onClick={() => onDelete(t)}
              >
                ✕
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
