import React from 'react';

const tones = {
  indigo: 'bg-primary-50 text-primary-600 ring-primary-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  sky: 'bg-sky-50 text-sky-700 ring-sky-100',
};

const StatCard = ({ title, value, subLabel, subValue, change, changeType, icon, tone = 'indigo', loading = false, className = '' }) => {
  const positive = changeType === 'positive';

  return (
    <div className={`card p-5 transition hover:shadow-pop hover:-translate-y-0.5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        {icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ${tones[tone]}`}>
            {React.cloneElement(icon, { className: 'h-5 w-5', 'aria-hidden': true })}
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-3 space-y-2.5">
          <div className="skeleton h-8 w-32" />
          <div className="skeleton h-4 w-40" />
        </div>
      ) : (
        <>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            {change != null && (
              <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 font-medium tabular-nums ${positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {positive ? '↗' : '↘'} {Math.abs(change).toFixed(1)}%
              </span>
            )}
            {subLabel && (
              <span>
                <span className="font-medium text-slate-700 tabular-nums">{subValue}</span> {subLabel}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StatCard;
