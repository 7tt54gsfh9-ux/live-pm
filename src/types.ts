export interface Unit {
  id: string;
  unitNumber: string;
  engineModel: string;
  location: string;
  /** ISO date YYYY-MM-DD */
  lastPm: string;
  /** ISO date YYYY-MM-DD */
  nextPm: string;
  /** PM interval in days (60 or 90). Missing = 60 (legacy units). */
  pmIntervalDays?: number;
}

export type StatusFilter = 'all' | 'overdue' | 'dueSoon' | 'onTrack';

export type UnitStatus = 'overdue' | 'dueSoon' | 'onTrack';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

/** Default PM interval (standard / gas drive). */
export const PM_INTERVAL_DAYS = 60;
/** Selectable PM schedules: 60 days (standard) or 90 days (electric drive). */
export const PM_INTERVAL_OPTIONS = [60, 90] as const;
export type PmIntervalDays = (typeof PM_INTERVAL_OPTIONS)[number];
export const DUE_SOON_DAYS = 15;

/** Unit's PM interval; legacy units without pmIntervalDays are 60 days. */
export function getUnitIntervalDays(unit: Pick<Unit, 'pmIntervalDays'>): PmIntervalDays {
  return unit.pmIntervalDays === 90 ? 90 : PM_INTERVAL_DAYS;
}
