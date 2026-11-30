const DAYS = [
  { key: 'mon', label: 'L' },
  { key: 'tue', label: 'M' },
  { key: 'wed', label: 'X' },
  { key: 'thu', label: 'J' },
  { key: 'fri', label: 'V' },
  { key: 'sat', label: 'S' },
  { key: 'sun', label: 'D' },
] as const;

interface IWeekdayStripProps {
  strengthDays?: string[] | null;
  runningDays?: string[] | null;
}

export function WeekdayStrip({ strengthDays, runningDays }: IWeekdayStripProps) {
  const sSet = new Set((strengthDays ?? []).map((d) => d.toLowerCase()));
  const rSet = new Set((runningDays ?? []).map((d) => d.toLowerCase()));

  return (
    <div className="flex items-center gap-1.5">
      {DAYS.map((day) => {
        const hasStrength = sSet.has(day.key);
        const hasRunning = rSet.has(day.key);
        let style = 'border-border-subtle bg-bg-input text-text-muted';
        let hint = `${day.label}: descanso`;
        if (hasStrength && hasRunning) {
          style = 'border-amber-fire/50 bg-amber-fire/15 text-amber-fire';
          hint = `${day.label}: fuerza + running`;
        } else if (hasStrength) {
          style = 'border-magma/50 bg-magma/15 text-magma-soft';
          hint = `${day.label}: fuerza`;
        } else if (hasRunning) {
          style = 'border-status-info/50 bg-status-info/15 text-status-info';
          hint = `${day.label}: running`;
        }

        return (
          <span
            key={day.key}
            title={hint}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold ${style}`}
          >
            {day.label}
          </span>
        );
      })}
    </div>
  );
}
