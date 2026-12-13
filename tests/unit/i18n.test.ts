import en from '../../src/i18n/en.json';
import fr from '../../src/i18n/fr.json';
import { formatLongDate } from '../../src/i18n/format';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') acc[path] = value;
    else Object.assign(acc, flatten(value, path));
    return acc;
  }, {});
}

describe('i18n', () => {
  // UT-22
  it('has exactly the same keys in FR and EN, with no empty value', () => {
    const frKeys = flatten(fr as Tree);
    const enKeys = flatten(en as Tree);
    expect(Object.keys(frKeys).sort()).toEqual(Object.keys(enKeys).sort());
    for (const [key, value] of [...Object.entries(frKeys), ...Object.entries(enKeys)]) {
      expect(value.trim(), `empty translation for ${key}`).not.toBe('');
    }
  });

  // UT-22 (interpolation placeholders must match)
  it('uses the same interpolation variables in both languages', () => {
    const frKeys = flatten(fr as Tree);
    const enKeys = flatten(en as Tree);
    const vars = (s: string) => (s.match(/{{\s*\w+\s*}}/g) ?? []).sort();
    for (const key of Object.keys(frKeys)) {
      expect(vars(enKeys[key] ?? ''), key).toEqual(vars(frKeys[key] ?? ''));
    }
  });

  // UT-23
  it('formats long dates per language', () => {
    const date = new Date(Date.UTC(2024, 6, 14));
    expect(formatLongDate(date, 'fr')).toBe('14 juillet 2024');
    expect(formatLongDate(date, 'en')).toBe('July 14, 2024');
  });

  // A-J3-05: the English editor talks about photo slots, not boxes
  it('uses "slot" rather than "box" in the English editor texts', () => {
    const enTexts = Object.values(flatten(en as Tree)).join(' ');
    expect(enTexts).not.toMatch(/\bbox(es)?\b/i);
  });
});
