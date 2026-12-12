/**
 * How many albums use a photo. Albums arrive with J2: until then every photo is "never used".
 * J2 plugs its album store in with `setUsageProvider`.
 */
type UsageProvider = (photoId: string) => number;

let provider: UsageProvider = () => 0;

export function usageCount(photoId: string): number {
  return provider(photoId);
}

export function setUsageProvider(next: UsageProvider): void {
  provider = next;
}
