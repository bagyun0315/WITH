import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

export function render() {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const css = ['bulletin.css', 'relationship.css', 'settings-sign-out.module.css']
    .map(file => read('app/' + file)).join('\n');
  const icon = Buffer.from(read('public/favicon.svg')).toString('base64');
  return read('tools/preview.html').replace('/* styles */', () => css).replace('ICON_DATA', icon);
}

export function server() {
  return createServer((req, res) => {
    if (req.url !== '/' || req.method !== 'GET') return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:"
    });
    res.end(render());
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'build') {
    mkdirSync('dist', { recursive: true });
    writeFileSync('dist/index.html', render());
    console.log('dist/index.html');
  } else if (process.argv[2] === 'serve') {
    server().listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173/'));
  } else throw Error('Expected build or serve');
}
