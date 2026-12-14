/**
 * Time estimates of an analysis (EV-24). The speed measured on this device during the last
 * analysis is remembered; before any measure, a prudent phone speed is assumed.
 */
const RATE_KEY = 'ambrea.indexRate';
/** Photos per second assumed before any measure (a mid-range phone; a PC is faster) */
export const DEFAULT_RATE = 4;
/** Below this, a measure is too short to be trusted */
const MIN_SAMPLE = { photos: 6, ms: 1500 };

export function storedRate(): number {
  try {
    const value = Number(localStorage.getItem(RATE_KEY));
    return Number.isFinite(value) && value > 0 ? value : DEFAULT_RATE;
  } catch {
    return DEFAULT_RATE;
  }
}

export function rememberRate(photos: number, ms: number): void {
  if (photos < MIN_SAMPLE.photos || ms < MIN_SAMPLE.ms) return;
  try {
    localStorage.setItem(RATE_KEY, String(Math.round((photos / ms) * 1000 * 10) / 10));
  } catch {
    // Private browsing: the default speed is kept
  }
}

/** Seconds needed to analyse `count` photos, at least 1 s */
export function estimateSeconds(count: number, rate = storedRate()): number {
  return Math.max(1, Math.ceil(count / rate));
}

/**
 * Seconds left: the speed measured since the start once it is reliable, the remembered one before.
 * `processed` counts only the photos analysed in this run (not those skipped as already done).
 */
export function remainingSeconds(
  left: number,
  processed: number,
  elapsedMs: number,
  rate = storedRate(),
): number {
  if (left <= 0) return 0;
  const measured =
    processed >= MIN_SAMPLE.photos && elapsedMs >= MIN_SAMPLE.ms
      ? (processed / elapsedMs) * 1000
      : rate;
  return estimateSeconds(left, measured);
}

/** « environ 20 s », « environ 3 min », « environ 1 h 10 » : rounded, never falsely precise */
export function durationParts(seconds: number): {
  unit: 's' | 'min' | 'h';
  value: number;
  minutes?: number;
} {
  if (seconds < 60) return { unit: 's', value: Math.max(5, Math.ceil(seconds / 5) * 5) };
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return { unit: 'min', value: minutes };
  return { unit: 'h', value: Math.floor(minutes / 60), minutes: minutes % 60 };
}
