// .claude/hooks/pre-commit-check.mjs
// PreToolUse hook (Bash): before any `git commit`, runs lint, typecheck and unit tests.
// Token-saving: prints nothing on success; on failure prints only the last lines and blocks (exit 2).
// E2E tests stay in `npm run verify` and in CI (too slow for every commit).
import { spawnSync } from 'node:child_process';

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let command = '';
  try {
    command = JSON.parse(input || '{}')?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }
  if (!/(^|&&|;|\|\|)\s*git\s+commit\b/.test(command)) process.exit(0);

  const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  for (const script of ['lint', 'typecheck', 'test']) {
    const r = spawnSync('npm', ['run', '--silent', script], {
      cwd,
      encoding: 'utf8',
      shell: process.platform === 'win32',
      timeout: 240000,
    });
    if (r.status !== 0) {
      const out = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split('\n').slice(-40).join('\n');
      process.stderr.write(`Commit bloqué : « npm run ${script} » échoue.\n${out}\n`);
      process.exit(2);
    }
  }
  process.exit(0);
});
