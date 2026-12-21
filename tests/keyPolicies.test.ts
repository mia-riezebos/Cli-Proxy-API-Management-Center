import { expect, test, spyOn } from 'bun:test';
import {
  applyPolicy,
  changeClientKey,
  loadPolicyModels,
  policyDraft,
} from '../src/features/config/keyPolicies';
import { quotaForKey, readKeyPolicies, readQuotaPollInterval } from '../src/services/api/policies';
import { buildConfigPatch } from '../src/services/api/configPatch';
import { apiClient } from '../src/services/api/client';
import { runVisualConfig } from './helpers/visualConfig';
import report from './fixtures/keyQuota.json';

const key = 'sk-example-f3a9';
const other = { key: 'sk-example-b222', name: 'Second' };
const policy = {
  key,
  name: 'spacedouut',
  providers: ['codex'],
  models: ['gpt-6.2-*'],
  quota: { codex: { '5h': 50, weekly: 20 } },
};

test('editing one policy preserves other keys, fractional and zero caps, and absent limits', () => {
  const policies = [policy, other];
  const draft = policyDraft(policies, key);
  expect(draft.providers).toEqual(['codex']);
  expect(applyPolicy(draft, policies)).toEqual(policies);
  draft.name = ' Alice ';
  draft.models = [' gpt-6.2-* ', 'gpt-6.2-*', ''];
  draft.providers = [];
  draft.caps.codex = { '5h': '0', weekly: '' };
  draft.caps.claude = { weekly: '12.5' };
  expect(applyPolicy(draft, policies)).toEqual([
    {
      key,
      name: 'Alice',
      models: ['gpt-6.2-*'],
      quota: { codex: { '5h': 0 }, claude: { weekly: 12.5 } },
    },
    other,
  ]);
  expect(applyPolicy(policyDraft([], key), policies)).toEqual([other]);
});

test('a provider selection limits live model options and keeps shared models', async () => {
  const request = spyOn(apiClient, 'get').mockImplementation(async (path) => {
    if (path === '/config') return {};
    if (path === '/credentials')
      return {
        files: [
          { name: 'a', type: 'codex' },
          { name: 'b', type: 'claude' },
        ],
      };
    return {
      models: [{ id: path.endsWith('=a') ? 'gpt-6.2-sol' : 'claude-opus-5-6' }, { id: 'shared' }],
    };
  });
  try {
    const catalog = await loadPolicyModels();
    expect(catalog.options([])).toEqual(['claude-opus-5-6', 'gpt-6.2-sol', 'shared']);
    expect(catalog.options(['codex'])).toEqual(['gpt-6.2-sol', 'shared']);
    expect(catalog.options(['claude'])).toEqual(['claude-opus-5-6', 'shared']);
  } finally {
    request.mockRestore();
  }
});

test('rotating or deleting a key patches its policy together with access.api-keys', () => {
  const before = JSON.stringify({
    access: { 'api-keys': [key, other.key], 'key-policies': [policy, other] },
  });
  const policies = runVisualConfig(before).visualValues.keyPolicies;
  for (const replacement of ['rotated', undefined]) {
    const keys = replacement ? [replacement, other.key] : [other.key];
    const visual = runVisualConfig(before, [
      { apiKeysText: keys.join('\n'), keyPolicies: changeClientKey(policies, key, replacement) },
    ]);
    expect(buildConfigPatch(before, visual.applyVisualChangesToYaml(before)).patch).toEqual({
      access: {
        'api-keys': keys,
        'key-policies': replacement ? [{ ...policy, key: replacement }, other] : [other],
      },
    });
    expect(() => visual.applyVisualChangesToYaml(before.replace('spacedouut', 'changed'))).toThrow(
      'changed concurrently'
    );
  }
});

test('quota uses the matching masked key, including uncapped windows and missing readings', () => {
  const pools = quotaForKey(report, key);
  expect(pools.find((pool) => pool.provider === 'claude')?.pools[0].windows[0]).toEqual({
    window: '5h',
    consumed: 5.7,
    cap: null,
    reset: '2026-12-22T02:00:00Z',
  });
  expect(pools.find((pool) => pool.provider === 'xai')?.pools[0]).toMatchObject({
    cappable: false,
    reason: 'no usage endpoint polled for this provider',
  });
  expect(quotaForKey(report, other.key)[0].pools[0].windows[0].consumed).toBe(0);
  expect(
    quotaForKey({ ...report, keys: [...report.keys, report.keys[0]] }, key)[0].pools[0].windows[0]
      .consumed
  ).toBeUndefined();
});

test('a configured cap stays editable before the pool has a first reading', () => {
  const cold = { ...report, pools: { devin: { provider: 'devin', cappable: true, accounts: 0 } } };
  expect(quotaForKey(cold, key)[0].pools[0].windows).toMatchObject([{ window: 'daily', cap: 50 }]);
  expect(quotaForKey(cold, other.key)[0].pools[0].windows).toEqual([]);
});

test('grouped pools share one provider selection but keep distinct windows and caps', () => {
  const providers = quotaForKey(report, key);
  const groups = providers.find((item) => item.provider === 'antigravity')?.pools;
  expect(
    groups?.map((pool) => [pool.id, pool.windows.map((item) => [item.window, item.consumed])])
  ).toEqual([
    ['antigravity/gemini', [['weekly', 12]]],
    ['antigravity/claude-gpt', [['weekly', 7.5]]],
  ]);
  expect(
    providers.find((item) => item.provider === 'devin')?.pools[0].windows.map((item) => item.window)
  ).toEqual(['daily']);
  const original = {
    ...policy,
    providers: ['antigravity', 'devin'],
    quota: {
      'antigravity/gemini': { weekly: 30 },
      'antigravity/claude-gpt': { weekly: 10 },
      devin: { daily: 50 },
    },
  };
  const draft = policyDraft([original], key);
  draft.caps['antigravity/gemini'].weekly = '20';
  expect(applyPolicy(draft, [original])[0].quota).toEqual({
    'antigravity/gemini': { weekly: 20 },
    'antigravity/claude-gpt': { weekly: 10 },
    devin: { daily: 50 },
  });
});

test('the first policy is created from an absent field using an unwrapped, conditional PUT', async () => {
  const read = spyOn(apiClient, 'getRaw')
    .mockRejectedValueOnce({ status: 404, apiCode: 'not_found' })
    .mockResolvedValueOnce({ data: { access: {} }, headers: { etag: '"abc"' } });
  const put = spyOn(apiClient, 'put').mockResolvedValue({ status: 'ok', 'config-version': 8 });
  try {
    const field = await readKeyPolicies();
    expect(field.value).toEqual([]);
    await field.save([policy]);
    expect(put).toHaveBeenCalledWith('/config/access/key-policies', [policy], {
      headers: { 'If-Match': '"abc"' },
    });
  } finally {
    read.mockRestore();
    put.mockRestore();
  }
});

test('Daybreak distinguishes unrestricted keys from policies and survives editing and rotation', () => {
  expect(policyDraft([], key).daybreak).toBe(true);
  const draft = policyDraft([policy], key);
  expect(draft.daybreak).toBe(false);
  const allowed = applyPolicy({ ...draft, daybreak: true }, [policy, other]);
  expect(allowed).toEqual([{ ...policy, daybreak: true }, other]);
  expect(policyDraft(changeClientKey(allowed, key, 'new'), 'new').daybreak).toBe(true);
  expect(applyPolicy(draft, allowed)[0].daybreak).toBe(false);
  const denied = applyPolicy({ ...policyDraft([], key), daybreak: false }, []);
  expect(denied).toEqual([{ key, daybreak: false }]);
  expect(policyDraft(denied, key).daybreak).toBe(false);
});

test('quota polling defaults to 300 seconds and saves a bare number with the current ETag', async () => {
  const read = spyOn(apiClient, 'getRaw')
    .mockRejectedValueOnce({ status: 404, apiCode: 'not_found' })
    .mockResolvedValueOnce({ data: { access: {} }, headers: { etag: '"a"' } })
    .mockResolvedValueOnce({ data: 90, headers: { etag: '"b"' } })
    .mockResolvedValueOnce({ data: 0, headers: {} });
  const put = spyOn(apiClient, 'put').mockResolvedValue({ status: 'ok' });
  try {
    const field = await readQuotaPollInterval();
    expect(field.value).toBe(300);
    expect(read).toHaveBeenCalledWith('/config/access/quota-poll-interval');
    await field.save(90);
    expect(put).toHaveBeenCalledWith('/config/access/quota-poll-interval', 90, {
      headers: { 'If-Match': '"a"' },
    });
    expect((await readQuotaPollInterval()).value).toBe(90);
    expect((await readQuotaPollInterval()).value).toBe(300);
  } finally {
    read.mockRestore();
    put.mockRestore();
  }
});
