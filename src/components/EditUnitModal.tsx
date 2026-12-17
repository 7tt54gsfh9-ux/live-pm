import { useEffect, useState, type FormEvent } from 'react';
import { addDays, formatShortDate } from '../lib/dates';
import { getUnitIntervalDays, type PmIntervalDays, type Unit } from '../types';
import { PmIntervalToggle } from './PmIntervalToggle';

export type UnitEditPatch = Partial<
  Pick<Unit, 'unitNumber' | 'engineModel' | 'location' | 'lastPm' | 'nextPm' | 'pmIntervalDays'>
>;

interface Props {
  unit: Unit | null;
  units: Unit[];
  open: boolean;
  onClose: () => void;
  onSave: (unit: Unit, patch: UnitEditPatch) => Promise<void>;
}

const norm = (s: string) => s.trim().toLowerCase();

export function EditUnitModal({ unit, units, open, onClose, onSave }: Props) {
  const [unitNumber, setUnitNumber] = useState('');
  const [location, setLocation] = useState('');
  const [engineModel, setEngineModel] = useState('');
  const [interval, setIntervalDays] = useState<PmIntervalDays>(60);
  const [lastPm, setLastPm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && unit) {
      setUnitNumber(unit.unitNumber);
      setLocation(unit.location ?? '');
      setEngineModel(unit.engineModel ?? '');
      setIntervalDays(getUnitIntervalDays(unit));
      setLastPm(unit.lastPm);
      setBusy(false);
      setError(null);
    }
  }, [open, unit]);

  if (!open || !unit) return null;

  const currentInterval = getUnitIntervalDays(unit);
  const scheduleChanged = lastPm !== unit.lastPm || interval !== currentInterval;
  // Only recalculate Next PM when the last PM date or the schedule changed,
  // so editing number / location / engine never moves an existing nextPm.
  const previewNextPm = scheduleChanged && lastPm ? addDays(lastPm, interval) : unit.nextPm;

  function findDuplicate(num: string): Unit | undefined {
    if (!unit) return undefined;
    return units.find((u) => u.id !== unit.id && norm(u.unitNumber ?? '') === norm(num));
  }

  const dup = unitNumber.trim() ? findDuplicate(unitNumber) : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!unit) return;
    const num = unitNumber.trim();
    if (!num) {
      setError('Unit number is required');
      return;
    }
    if (findDuplicate(num)) {
      setError(`Unit ${num} already exists. Use a different unit number.`);
      return;
    }
    if (!lastPm) {
      setError('Last PM date is required');
      return;
    }

    const patch: UnitEditPatch = {};
    if (num !== unit.unitNumber) patch.unitNumber = num;
    if (location.trim() !== (unit.location ?? '')) patch.location = location.trim();
    if (engineModel.trim() !== (unit.engineModel ?? '')) patch.engineModel = engineModel.trim();
    if (lastPm !== unit.lastPm) patch.lastPm = lastPm;
    if (interval !== currentInterval) patch.pmIntervalDays = interval;
    if (scheduleChanged) {
      const next = addDays(lastPm, interval);
      if (next !== unit.nextPm) patch.nextPm = next;
    }

    if (Object.keys(patch).length === 0) {
      onClose();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave(unit, patch);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    'mt-1 w-full rounded-lg bg-white border border-[#E4E4E7] px-3 py-2.5 text-base text-[#121212]';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white border border-[#E4E4E7] p-5 shadow-2xl space-y-3 text-[#121212]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#121212]">Edit unit</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="text-[#71717A] hover:text-[#121212] text-xl px-2"
          >
            ×
          </button>
        </div>

        <label className="block text-sm">
          <span className="text-[#71717A]">Unit number</span>
          <input
            required
            className={`${inputCls} ${dup ? 'border-[#B91C1C]' : ''}`}
            value={unitNumber}
            onChange={(e) => {
              setUnitNumber(e.target.value);
              setError(null);
            }}
            placeholder="e.g. 8450"
          />
        </label>
        {dup && (
          <p className="text-sm text-[#B91C1C]">Unit {unitNumber.trim()} already exists. Use a different unit number.</p>
        )}

        <label className="block text-sm">
          <span className="text-[#71717A]">Location</span>
          <input
            className={inputCls}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Pad / site name"
          />
        </label>

        <label className="block text-sm">
          <span className="text-[#71717A]">Engine model</span>
          <input
            className={inputCls}
            value={engineModel}
            onChange={(e) => setEngineModel(e.target.value)}
            placeholder="e.g. CAT 3306 NAC"
          />
        </label>

        <div className="block text-sm">
          <span className="text-[#71717A]">PM schedule</span>
          <PmIntervalToggle value={interval} onChange={setIntervalDays} disabled={busy} />
        </div>

        <label className="block text-sm">
          <span className="text-[#71717A]">Last PM</span>
          <input
            type="date"
            required
            className={inputCls}
            value={lastPm}
            onChange={(e) => setLastPm(e.target.value)}
          />
        </label>

        <p className="text-xs text-[#71717A]">
          Next PM:{' '}
          <span className="text-[#3F3F46] font-medium">
            {previewNextPm ? formatShortDate(previewNextPm) : '—'}
          </span>
          {scheduleChanged ? ' (recalculated)' : ' (unchanged)'}
        </p>

        {error && <p className="text-sm text-[#B91C1C]">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="flex-1 rounded-xl bg-zinc-100 py-3 text-sm font-medium text-[#3F3F46] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !!dup}
            className="flex-1 rounded-xl bg-black hover:bg-[#1a1a1a] text-white py-3 text-sm font-semibold disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
