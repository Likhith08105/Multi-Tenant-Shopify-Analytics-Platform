import React, { useState } from 'react';
import { Popover } from '@headlessui/react';
import { CalendarDaysIcon, ChevronDownIcon, CheckIcon } from '@heroicons/react/20/solid';
import { getDateRanges } from '../utils/helpers';

const DateRangeSelector = ({ onDateRangeChange, selectedRange }) => {
  const [custom, setCustom] = useState({ start: '', end: '' });
  const [showCustom, setShowCustom] = useState(false);
  const ranges = getDateRanges();
  const invalid = custom.start && custom.end && new Date(custom.start) > new Date(custom.end);

  return (
    <Popover className="relative">
      <Popover.Button className="btn-secondary h-10">
        <CalendarDaysIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
        <span>{selectedRange?.label || 'Select date range'}</span>
        <ChevronDownIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </Popover.Button>

      <Popover.Panel className="absolute right-0 z-30 mt-2 w-64 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-pop animate-fade-up">
        {({ close }) => (
          <>
            {Object.entries(ranges).map(([key, range]) => (
              <button
                key={key}
                onClick={() => { setShowCustom(false); onDateRangeChange(range, key); close(); }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
              >
                {range.label}
                {selectedRange?.label === range.label && <CheckIcon className="h-4 w-4 text-primary-600" />}
              </button>
            ))}
            <div className="my-1 border-t border-slate-100" />
            <button onClick={() => setShowCustom(!showCustom)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100">
              Custom range
              {selectedRange?.label === 'Custom Range' && <CheckIcon className="h-4 w-4 text-primary-600" />}
            </button>
            {showCustom && (
              <div className="space-y-2 px-3 pb-3 pt-1">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="range-start">Start date</label>
                  <input id="range-start" type="date" className="input py-1.5" value={custom.start} onChange={(e) => setCustom((p) => ({ ...p, start: e.target.value }))} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="range-end">End date</label>
                  <input id="range-end" type="date" className="input py-1.5" value={custom.end} onChange={(e) => setCustom((p) => ({ ...p, end: e.target.value }))} />
                </div>
                {invalid && <p className="text-xs text-red-600">Start date must be before end date.</p>}
                <button
                  className="btn-primary w-full py-1.5"
                  disabled={!custom.start || !custom.end || invalid}
                  onClick={() => {
                    const end = new Date(custom.end);
                    end.setHours(23, 59, 59, 999);
                    onDateRangeChange({ start: new Date(custom.start), end, label: 'Custom Range' }, 'custom');
                    close();
                  }}
                >
                  Apply
                </button>
              </div>
            )}
          </>
        )}
      </Popover.Panel>
    </Popover>
  );
};

export default DateRangeSelector;
