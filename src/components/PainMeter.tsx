interface IPainMeterProps {
  maxPain: number;
  compact?: boolean;
}

export function PainMeter({ maxPain, compact = false }: IPainMeterProps) {
  const clamped = Math.max(0, Math.min(10, maxPain));
  const tone =
    clamped <= 1
      ? 'bg-status-success'
      : clamped <= 3
        ? 'bg-amber-fire'
        : 'bg-status-warning';

  return (
    <div className="flex items-center gap-2">
      <div className={`flex gap-0.5 ${compact ? 'w-16' : 'w-24'}`}>
        {Array.from({ length: 5 }, (_, idx) => {
          const threshold = (idx + 1) * 2;
          const active = clamped >= threshold - 1 && clamped > 0;
          return (
            <span
              key={idx}
              className={`h-1.5 flex-1 rounded-full ${
                active ? tone : 'bg-white/10'
              }`}
            />
          );
        })}
      </div>
      <span className="tabular-nums font-mono text-[11px] text-text-muted">
        {clamped}/10
      </span>
    </div>
  );
}
