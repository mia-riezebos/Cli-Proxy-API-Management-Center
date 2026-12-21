import { expect, test } from 'bun:test';
import { harnessMap, harnessRows } from '../src/features/routing/nativeHarness';

test('unrestricted providers are omitted and blocked or offline providers survive editing', () => {
  const rules = { claude: ['claude'], antigravity: [], offline: ['interactions'] };
  const rows = harnessRows(rules, []);
  expect(harnessMap(rows)).toEqual(rules);
  expect(rows.find((row) => row.provider === 'codex')?.restricted).toBe(false);
  expect(rows.find((row) => row.provider === 'antigravity')).toMatchObject({
    restricted: true,
    allowed: [],
  });
  for (const row of rows) {
    if (row.provider === 'claude') row.restricted = false;
    if (row.provider === 'codex') {
      row.restricted = true;
      row.allowed = ['openai', 'openai-response'];
    }
  }
  expect(harnessMap(rows)).toEqual({
    antigravity: [],
    offline: ['interactions'],
    codex: ['openai', 'openai-response'],
  });
});
