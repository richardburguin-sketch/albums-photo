// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// UT-24 / CLAUDE.md rule 4: no hard-coded UI text in JSX. Every visible string goes through t('…').
// Checks JSX text nodes and string literals in user-visible attributes.
const VISIBLE_ATTRIBUTES = new Set([
  'title',
  'alt',
  'placeholder',
  'aria-label',
  'aria-description',
]);
const ALLOWED = /^[\s\d\p{P}\p{S}]*$/u; // punctuation, symbols, digits and whitespace only

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return tsxFiles(full);
    return full.endsWith('.tsx') ? [full] : [];
  });
}

function findLiterals(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && !ALLOWED.test(node.text)) {
      found.push(node.text.trim());
    }
    if (ts.isJsxAttribute(node) && VISIBLE_ATTRIBUTES.has(node.name.getText(source))) {
      const init = node.initializer;
      if (init && ts.isStringLiteral(init) && !ALLOWED.test(init.text)) found.push(init.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found.map((text) => `${path.relative(process.cwd(), file)}: "${text}"`);
}

describe('UT-24 no hard-coded UI text', () => {
  it('finds no literal text in src/**/*.tsx', () => {
    // The logo lettering ("ambrea", the "a" of the monogram) is a drawing, hidden from screen
    // readers, never a translatable text: src/ui/brand is left out (design system, J1.5)
    const brand = path.resolve('src/ui/brand') + path.sep;
    const offenders = tsxFiles(path.resolve('src'))
      .filter((file) => !file.startsWith(brand))
      .flatMap(findLiterals);
    expect(offenders).toEqual([]);
  });

  it('detects a hard-coded string (self-check of the detector)', () => {
    const tmp = path.resolve('tests/unit/__sample__.tsx');
    const source = ts.createSourceFile(
      tmp,
      'const X = () => <p title="Bonjour">Texte en dur</p>;',
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const texts: string[] = [];
    const visit = (n: ts.Node) => {
      if (ts.isJsxText(n) && !ALLOWED.test(n.text)) texts.push(n.text);
      ts.forEachChild(n, visit);
    };
    visit(source);
    expect(texts).toEqual(['Texte en dur']);
  });
});
