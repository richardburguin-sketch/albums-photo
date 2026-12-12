// .claude/hooks/format.mjs
// PostToolUse hook: formats the file Claude just edited with Prettier.
// Pure Node (no jq needed), works on Windows, macOS, Linux and in cloud sessions.
// Never blocks Claude: always exits 0.
import { execFileSync } from 'node:child_process';

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(input || '{}');
    const file = payload?.tool_input?.file_path;
    if (!file || !/\.(ts|tsx|js|jsx|mjs|css|json|md)$/i.test(file)) return;
    if (/[\\/](node_modules|sample-photos|tests[\\/]fixtures[\\/]photos)[\\/]/.test(file)) return;
    execFileSync('npx', ['--no-install', 'prettier', '--write', '--ignore-unknown', file], {
      stdio: 'ignore',
      shell: process.platform === 'win32',
      timeout: 20000,
    });
  } catch {
    // Formatting is best-effort; ignore errors (e.g. Prettier not installed yet).
  }
  process.exit(0);
});
