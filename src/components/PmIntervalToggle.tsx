import { PM_INTERVAL_OPTIONS, type PmIntervalDays } from '../types';

interface Props {
  value: PmIntervalDays;
  onChange: (value: PmIntervalDays) => void;
  disabled?: boolean;
}

const LABELS: Record<PmIntervalDays, string> = {
  60: 'Standard',
  90: 'Electric drive',
};

export function PmIntervalToggle({ value, onChange, disabled }: Props) {
  return (
    <div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup" aria-label="PM schedule">
      {PM_INTERVAL_OPTIONS.map((days) => {
        const active = value === days;
        return (
          <button
            key={days}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(days)}
            className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              active
                ? 'bg-black border-black text-white'
                : 'bg-white border-[#E4E4E7] text-[#3F3F46] hover:border-[#A1A1AA]'
            }`}
          >
            {days} days
            <span className={`block text-[11px] font-medium ${active ? 'text-zinc-300' : 'text-[#71717A]'}`}>
              {LABELS[days]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
