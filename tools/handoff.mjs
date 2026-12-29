import { mkdirSync, writeFileSync } from 'node:fs';
import { git } from './check.mjs';

const time = new Date().toISOString();
const branch = git('rev-parse', '--abbrev-ref', 'HEAD').trim();
const head = git('rev-parse', 'HEAD').trim();
const changes = git('-c', 'core.quotepath=false', 'status', '--short', '--untracked-files=all').trimEnd();
const prior = git('-c', 'core.quotepath=false', 'show', '-1', '--format=', '--name-only', 'HEAD').trim();
const labels = ['완료 또는 중단 지점', '변경 이유', '빌드', '테스트 및 린트', '오류', '미완료', '다음 우선순위'];
const lines = labels.map((label, i) => '- ' + label + ' — ' + (process.argv[i+2] || '미기록'));
const file = '.local/handoff-' + time.replace(/[:.]/g, '-') + '.md';
mkdirSync('.local', { recursive: true });
writeFileSync(file, [
  '## ' + time, '', '공개본 ' + branch + ' @ ' + head, '',
  ...lines, '', '커밋 전 변경 파일', '', '```', changes || '없음', '```', '',
  '최근 커밋 파일', '', '```', prior || '없음', '```', ''
].join('\n'), {flag:'wx'});
console.log(file + ' — 비공개 초안입니다. 검토 후 공개 가능한 요약만 HANDOFF.md에 반영하세요.');
