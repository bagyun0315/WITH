import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const allowed = new Set([
  '.env.example', '.gitignore', 'LICENSE', 'CHANGELOG.md', 'README.md',
  'AGENTS.md', 'PROGRESS.md', 'HANDOFF.md', 'ARCHITECTURE.md', 'KNOWN_ISSUES.md',
  'package.json', 'package-lock.json', 'app/bulletin.css', 'app/relationship.css',
  'app/settings-sign-out.module.css', 'public/favicon.svg', 'hooks/use-mobile.ts',
  'tools/preview.html', 'tools/preview.mjs', 'tools/public.test.mjs', 'tools/check.mjs',
  'tools/handoff.mjs'
]);
const risky = [
  /(?:gh[pousr]_|github_pat_|sk-(?:or-|proj-)?|AIza|gsk_|AKIA)[a-zA-Z0-9_-]{14,}/,
  /-----BEGIN [\w ]*PRIVATE KEY-----|eyJ[\w-]{12,}\.[\w-]{12,}\.[\w-]+/,
  /(?:https?|postgres(?:ql)?|mysql):\/\/[^/\s]+:[^/\s]+@/i,
  /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|(?:\+82[- ]?|0)1[016789][- ]?\d{3,4}[- ]?\d{4}\b/,
  /(?:api[_-]?key|password|secret|token|beta_code)["']?[ \t]*[:=][ \t]*["']?[^\s"'#,;]{4,}/i,
  /[A-Z]:[\\/]Users[\\/]|\/(?:home|Users)\/[\w.-]+\//i
];

export function safe(path, data) {
  if (!allowed.has(path) || data.includes('\0') || risky.some(re => re.test(data))) return false;
  return path !== '.env.example' || data.split(/\r?\n/).every(line => /^(?:\s*|#.*|[A-Z_0-9]+=)$/.test(line));
}
export function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

function security() {
  const entries = git('ls-files', '-s', '-z').split('\0').filter(Boolean);
  if (!entries.length || git('rev-parse', '--show-prefix').trim()) throw Error('Run in the public repository root');
  for (const entry of entries) {
    const [meta, path] = entry.split('\t');
    const [mode, hash, stage] = meta.split(' ');
    if (!/^100(644|755)$/.test(mode) || stage !== '0' || !allowed.has(path) ||
        !safe(path, git('cat-file', 'blob', hash)) || !safe(path, readFileSync(path, 'utf8'))) {
      throw Error('Review blocked file or index entry: ' + path);
    }
  }
  console.log('Checked tracked files and staged blobs:', entries.length);
}

function lint() {
  for (const path of readdirSync('tools').filter(f => f.endsWith('.mjs'))) {
    execFileSync(process.execPath, ['--check', 'tools/' + path]);
  }
  for (const path of allowed) {
    const data = readFileSync(path, 'utf8');
    if (/^(<<<<<<< |>>>>>>> |=======$)/m.test(data)) throw Error('Conflict in ' + path);
    if (path.endsWith('.css') && data.split('{').length !== data.split('}').length)
      throw Error('Unbalanced CSS in ' + path);
    if (path.endsWith('.json')) JSON.parse(data);
  }
  console.log('Syntax and file checks passed');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'lint') lint();
  else if (process.argv[2] === 'security') security();
  else throw Error('Expected lint or security');
}
