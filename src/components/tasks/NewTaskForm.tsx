"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DURATION_PRESETS } from "@/lib/types";
import { applesForMinutes } from "@/lib/rewards";

export function NewTaskForm({
  onCreate,
  busy,
}: {
  onCreate: (name: string, minutes: number, startNow: boolean) => void;
  busy: boolean;
}) {
  const [name, setName] = useState("");
  const [minutes, setMinutes] = useState<number>(30);
  const [custom, setCustom] = useState("");

  const canSubmit = name.trim().length > 0 && minutes > 0 && !busy;

  function chooseCustom(value: string) {
    setCustom(value);
    const n = parseInt(value, 10);
    if (!Number.isNaN(n) && n > 0) setMinutes(n);
  }

  function submit(startNow: boolean) {
    if (!canSubmit) return;
    onCreate(name.trim(), minutes, startNow);
    setName("");
    setCustom("");
    setMinutes(30);
  }

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="font-pixel text-sm text-accent-strong">New study task</h2>

      <label className="mt-5 block text-xs font-semibold text-muted">
        Task name
      </label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Linear Algebra Revision"
        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
      />

      <label className="mt-5 block text-xs font-semibold text-muted">
        Duration
      </label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {DURATION_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              setMinutes(preset);
              setCustom("");
            }}
            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
              minutes === preset && custom === ""
                ? "bg-accent text-white"
                : "bg-surface-alt text-foreground hover:bg-border"
            }`}
          >
            {preset}m
          </button>
        ))}
        <input
          value={custom}
          onChange={(e) => chooseCustom(e.target.value)}
          inputMode="numeric"
          placeholder="Custom"
          className={`w-24 rounded-xl border px-3 py-2 text-sm outline-none focus:border-accent ${
            custom !== "" ? "border-accent" : "border-border"
          } bg-background`}
        />
      </div>

      <p className="mt-3 text-xs text-muted">
        Earns{" "}
        <span className="font-semibold text-apple">
          {applesForMinutes(minutes)} apples
        </span>{" "}
        on completion.
      </p>

      <div className="mt-5 flex gap-2">
        <Button onClick={() => submit(true)} disabled={!canSubmit}>
          Start now
        </Button>
        <Button
          variant="secondary"
          onClick={() => submit(false)}
          disabled={!canSubmit}
        >
          Save for later
        </Button>
      </div>
    </div>
  );
}
