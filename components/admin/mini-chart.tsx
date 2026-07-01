"use client";

interface BarChartProps {
  data: { date: string; amount: number }[];
  label?: string;
}

export function BarChart({ data, label }: BarChartProps) {
  const max = Math.max(...data.map(d => d.amount), 1);
  return (
    <div className="rounded-[24px] border border-white/10 bg-[rgba(38,38,44,0.72)] p-5">
      {label && <p className="mb-4 text-sm font-black">{label}</p>}
      <div className="flex h-32 items-end gap-2">
        {data.map((d, i) => {
          const heightPct = (d.amount / max) * 100;
          return (
            <div key={i} className="group relative flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-xl bg-[linear-gradient(180deg,#afa5ff,rgba(175,165,255,0.18))] transition-all duration-300"
                style={{ height: `${Math.max(heightPct, 4)}%` }}
              />
              {/* Tooltip */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1c1c28] px-2 py-0.5 text-[10px] font-bold text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100">
                ${d.amount.toFixed(0)}
              </div>
              <span className="text-[9px] font-bold text-muted">{d.date}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DonutChartProps {
  data: { label: string; value: number; color: string }[];
  label?: string;
}

export function DonutChart({ data, label }: DonutChartProps) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const size = 96;
  const r = 36;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const slices = data.map(d => {
    const pct = d.value / total;
    const dash = pct * circumference;
    const slice = { ...d, dash, offset };
    offset += dash;
    return slice;
  });

  return (
    <div className="rounded-[24px] border border-white/10 bg-[rgba(38,38,44,0.72)] p-5">
      {label && <p className="mb-4 text-sm font-black">{label}</p>}
      <div className="flex items-center gap-6">
        <svg width={size} height={size} className="shrink-0 -rotate-90">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={12} />
          {slices.map((s, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={12}
              strokeDasharray={`${s.dash} ${circumference - s.dash}`}
              strokeDashoffset={-s.offset}
            />
          ))}
        </svg>
        <div className="grid gap-2">
          {data.map((d, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full shrink-0" style={{ background: d.color }} />
              <span className="text-xs text-muted">{d.label}</span>
              <span className="ml-auto text-xs font-bold">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
