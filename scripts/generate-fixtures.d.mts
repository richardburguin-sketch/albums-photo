export interface FixtureEntry {
  file: string;
  takenAt?: string | null;
  width?: number;
  height?: number;
  orientation?: number;
  hasExif?: boolean;
  unsupported?: boolean;
}
export function generateFixtures(options: {
  outDir: string;
  count?: number;
  seed?: number;
}): Promise<FixtureEntry[]>;
