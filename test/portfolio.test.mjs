import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../public/', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');

test('local links, screenshots and font files resolve', () => {
  const assets = [...html.matchAll(/(?:src|href|data-screen)="([^"#]+)"/g)]
    .map(match => match[1]).filter(path => !path.startsWith('https://'));
  for (const path of assets) {
    const file = new URL(path, root);
    assert.ok(statSync(file).isFile(), path);
    if (!path.endsWith('.css')) continue;
    const css = readFileSync(file, 'utf8');
    for (const [, url] of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      assert.ok(statSync(new URL(url, file)).isFile(), url);
    }
  }
});

test('navigation, project tabs and article links have targets', () => {
  for (const [, id] of html.matchAll(/(?:href="#|aria-controls=")([^"]+)"/g)) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  for (const [, id] of html.matchAll(/<template id="([^"]+)"/g)) {
    assert.ok(html.includes('href="#' + id + '"'), id);
  }
});
