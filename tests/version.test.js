import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assetVersion } from '../tools/stamp.mjs';

// Every page must load JS/CSS with ?v=<hash of current files>, so browsers never mix cached old modules with new ones.
for (const page of ['index.html', 'work.html']) {
  test(`${page} asset URLs carry the current version`, () => {
    const html = readFileSync(new URL('../' + page, import.meta.url), 'utf8'), v = assetVersion();
    const refs = [...html.matchAll(/(?:src|href)="((?:js|css|lib)\/[^"]+)"/g)].map(m => m[1]);
    assert.ok(refs.length > 0);
    for (const r of refs) assert.ok(r.endsWith('?v=' + v), `${page}: ${r} not stamped with ${v}`);
    const map = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
    assert.ok(map['./js/projects.js'].endsWith('?v=' + v), `${page}: import map does not version modules`);
  });
}
