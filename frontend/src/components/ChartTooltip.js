import React from 'react';

const ChartTooltip = ({ active, payload, label, formatters = {}, labelFormatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 px-3 py-2 shadow-pop backdrop-blur">
      <p className="mb-1 text-xs font-medium text-slate-500">{labelFormatter ? labelFormatter(label) : label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.stroke || p.fill }} />
          <span className="text-slate-600">{p.name}</span>
          <span className="ml-auto pl-4 font-semibold text-slate-900 tabular-nums">
            {(formatters[p.dataKey] || ((v) => v))(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ChartTooltip;
