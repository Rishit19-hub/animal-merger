"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ADD_TIME_OPTIONS } from "@/lib/types";

// Quick "extend the study session" controls: +5 / +10 / +15 / custom.
export function AddTimeControls({
  onAdd,
  disabled,
}: {
  onAdd: (minutes: number) => void;
  disabled?: boolean;
}) {
  const [custom, setCustom] = useState("");

  function addCustom() {
    const n = parseInt(custom, 10);
    if (!Number.isNaN(n) && n > 0) {
      onAdd(n);
      setCustom("");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-semibold text-muted">Add time</span>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {ADD_TIME_OPTIONS.map((m) => (
          <Button
            key={m}
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => onAdd(m)}
          >
            +{m}m
          </Button>
        ))}
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCustom()}
          inputMode="numeric"
          placeholder="min"
          disabled={disabled}
          className="w-16 rounded-xl border border-border bg-background px-2 py-1.5 text-sm outline-none focus:border-accent disabled:opacity-50"
        />
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || custom === ""}
          onClick={addCustom}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
