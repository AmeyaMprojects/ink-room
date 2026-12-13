import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../js/projects.js';
import { timeOfDay } from '../js/time.js';

test('projects have unique ids and valid kinds', () => {
  const ids = PROJECTS.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PROJECTS) assert.ok(['generative', 'template'].includes(p.kind), p.id);
});

test('generative projects all have https urls', () => {
  for (const p of PROJECTS.filter(p => p.kind === 'generative')) assert.match(p.url, /^https:\/\//, p.id);
});

test('timeOfDay(12) is full day', () => {
  const t = timeOfDay(12);
  assert.equal(t.day, 1);
  assert.equal(t.isNight, false);
});

test('timeOfDay(0) is night', () => assert.ok(timeOfDay(0).isNight));

test('timeOfDay(18.5) is dusk', () => {
  const t = timeOfDay(18.5);
  assert.ok(t.isDusk);
  assert.equal(t.isNight, false);
});

test('timeOfDay wraps', () => assert.deepEqual(timeOfDay(24.2), timeOfDay(0.2)));

test('photos have alt text and both image sizes on disk', async () => {
  const { PHOTOS } = await import('../js/projects.js');
  const { existsSync } = await import('node:fs');
  assert.ok(PHOTOS.length >= 11);
  assert.equal(new Set(PHOTOS.map(p => p.id)).size, PHOTOS.length);
  for (const p of PHOTOS) {
    assert.ok(p.alt && p.alt.length > 10, p.id + ' alt');
    for (const f of [p.src, p.thumb]) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
  }
});
