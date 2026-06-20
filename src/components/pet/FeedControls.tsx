"use client";

import { Button } from "@/components/ui/Button";
import { AppleIcon } from "@/components/ui/AppleBalance";
import { INTERACTION_COSTS, type InteractionType } from "@/lib/rewards";

const ACTIONS: { type: InteractionType; label: string; emoji: string }[] = [
  { type: "feed", label: "Feed apple", emoji: "🍎" },
  { type: "treat", label: "Give treat", emoji: "🐟" },
  { type: "play", label: "Play", emoji: "🧶" },
];

// Spend apples to care for the cat. Each action is disabled when the user
// cannot afford it.
export function FeedControls({
  apples,
  busy,
  onInteract,
}: {
  apples: number;
  busy: boolean;
  onInteract: (type: InteractionType) => void;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
      <h3 className="font-pixel text-xs text-accent-strong">Care for your cat</h3>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {ACTIONS.map(({ type, label, emoji }) => {
          const cost = INTERACTION_COSTS[type];
          const affordable = apples >= cost && !busy;
          return (
            <button
              key={type}
              onClick={() => onInteract(type)}
              disabled={!affordable}
              className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-surface-alt px-2 py-3 text-center transition hover:bg-border disabled:opacity-40"
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs font-semibold text-foreground">
                {label}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-apple">
                <AppleIcon size={12} /> {cost}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
