/**
 * Design-system guard rails. Destination in the repo: tests/unit/design-tokens.test.ts
 * UT-DS-01: no raw colour in components (only CSS variables from tokens).
 * UT-DS-02: tokens.ts and tokens.css stay in sync.
 * UT-DS-03: the brand tagline is identical in FR and EN (never translated).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { brand, color } from '../../src/ui/brand/tokens';

const SRC = join(__dirname, '../../src');
const ALLOWED = new Set([join(SRC, 'ui/brand/tokens.css'), join(SRC, 'ui/brand/tokens.ts')]);
const HEX = /#[0-9a-fA-F]{3,8}\b/g;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|css)$/.test(name) ? [p] : [];
  });
}

describe('design system', () => {
  it('UT-DS-01: components use tokens, not raw hex colours', () => {
    const offenders = files(SRC)
      .filter((f) => !ALLOWED.has(f))
      .flatMap((f) => (readFileSync(f, 'utf8').match(HEX) ?? []).map((hex) => `${f}: ${hex}`));
    expect(offenders).toEqual([]);
  });

  it('UT-DS-02: tokens.ts matches tokens.css', () => {
    const css = readFileSync(join(SRC, 'ui/brand/tokens.css'), 'utf8').toUpperCase();
    for (const hex of Object.values(color)) expect(css).toContain(hex.toUpperCase());
  });

  it('UT-DS-03: the tagline is never translated', () => {
    const fr = JSON.parse(readFileSync(join(SRC, 'i18n/fr.json'), 'utf8'));
    const en = JSON.parse(readFileSync(join(SRC, 'i18n/en.json'), 'utf8'));
    expect(fr.brand.tagline).toBe(brand.tagline);
    expect(en.brand.tagline).toBe(brand.tagline);
  });
});
