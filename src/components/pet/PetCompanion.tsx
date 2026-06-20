"use client";

import type { CatAnimation } from "@/lib/types";
import { PixelCat } from "./PixelCat";

// The always-visible cat. Clicking/petting it triggers a free reaction
// (handled by the parent via onPet). A floating emoji rises on interactions.
export function PetCompanion({
  animation,
  name,
  mood,
  floatEmoji,
  floatKey,
  onPet,
}: {
  animation: CatAnimation;
  name: string;
  mood: string;
  floatEmoji: string | null;
  floatKey: number;
  onPet: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-border bg-surface p-6 shadow-sm">
      <div className="relative">
        {floatEmoji && (
          <span
            key={floatKey}
            className="float-up pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-2xl"
          >
            {floatEmoji}
          </span>
        )}
        <button
          onClick={onPet}
          aria-label={`Pet ${name}`}
          className="cursor-pointer rounded-2xl p-2 transition hover:bg-surface-alt active:scale-95"
        >
          <PixelCat animation={animation} size={150} />
        </button>
      </div>
      <p className="mt-2 font-pixel text-xs text-accent-strong">{name}</p>
      <p className="text-xs capitalize text-muted">{mood}</p>
      <p className="mt-1 text-[11px] text-muted">Tap to pet</p>
    </div>
  );
}
