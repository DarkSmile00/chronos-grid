interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="21"
          height="21"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line x1="12" y1="1.5" x2="12" y2="22.5" stroke="currentColor" strokeWidth="1.5" />
        <line x1="1.5" y1="12" x2="22.5" y2="12" stroke="currentColor" strokeWidth="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" fill="#f97316" />
      </svg>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Chronos Grid
        </span>
      )}
    </span>
  );
}
