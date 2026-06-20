// Apple currency badge shown in the header.
export function AppleBalance({ apples }: { apples: number }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 shadow-sm">
      <AppleIcon />
      <span className="font-pixel text-xs text-apple">{apples}</span>
    </div>
  );
}

export function AppleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className="pixelated"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* leaf + stem */}
      <rect x="8" y="2" width="1" height="2" fill="#7a5a3a" />
      <rect x="9" y="2" width="2" height="1" fill="var(--accent)" />
      {/* apple body */}
      <rect x="4" y="4" width="8" height="2" fill="var(--apple)" />
      <rect x="3" y="6" width="10" height="5" fill="var(--apple)" />
      <rect x="4" y="11" width="8" height="2" fill="var(--apple)" />
      {/* shine */}
      <rect x="5" y="6" width="2" height="2" fill="var(--gold)" />
    </svg>
  );
}
