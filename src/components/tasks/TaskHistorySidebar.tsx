"use client";

import { useState } from "react";
import type { Task } from "@/lib/types";
import { formatDate, formatMinutes } from "@/lib/timer";
import { AppleIcon } from "@/components/ui/AppleBalance";

// Collapsible panel listing finished study sessions (completed + abandoned).
export function TaskHistorySidebar({ tasks }: { tasks: Task[] }) {
  const [open, setOpen] = useState(true);
  const history = tasks.filter(
    (t) => t.status === "completed" || t.status === "abandoned",
  );

  return (
    <aside className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between"
      >
        <h2 className="font-pixel text-sm text-accent-strong">Task history</h2>
        <span className="text-muted">{open ? "▾" : "▸"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-2">
          {history.length === 0 && (
            <p className="text-sm text-muted">
              No completed sessions yet. Finish a timer to see it here.
            </p>
          )}
          {history.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-border bg-surface-alt px-4 py-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-foreground">
                  {t.name}
                </span>
                <StatusPill status={t.status} />
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted">
                <span>{formatDate(t.completed_at)}</span>
                <span>{formatMinutes(t.actual_minutes ?? t.planned_minutes)}</span>
              </div>
              {t.apples_earned > 0 && (
                <div className="mt-1 flex items-center gap-1 text-xs text-apple">
                  <AppleIcon size={12} /> +{t.apples_earned}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

function StatusPill({ status }: { status: Task["status"] }) {
  const completed = status === "completed";
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
        completed
          ? "bg-accent/15 text-accent-strong"
          : "bg-muted/15 text-muted"
      }`}
    >
      {completed ? "Done" : "Incomplete"}
    </span>
  );
}
