import { expect, test } from 'bun:test';
import { consoleIndex, searchConsole } from '@/components/layout/consoleSearch';
import { destinations } from '@/components/layout/destinations';
import { CONFIG_FIELD_SEARCH_INDEX } from '@/features/config/searchIndex';
import { FIELD_VALUE_KEYS } from '@/features/config/constants';
import i18n from '@/i18n';
import { LANGUAGE_ORDER } from '@/utils/constants';

test('every page and every form field can be found by its translated label and config path', () => {
  for (const locale of LANGUAGE_ORDER) {
    const t = i18n.getFixedT(locale);
    const index = consoleIndex(t, true);
    const paths = (query: string) => searchConsole(index, query).map((result) => result.path);
    for (const entry of index) {
      expect(entry.label).not.toMatch(/{{|returned an object/);
      expect(searchConsole(index, entry.label)).toContain(entry);
    }
    for (const { items } of destinations(true)) {
      for (const item of items) expect(paths(t(item.labelKey))).toContain(item.path);
    }
    for (const id of Object.keys(FIELD_VALUE_KEYS)) {
      const field = CONFIG_FIELD_SEARCH_INDEX.find((entry) => entry.fieldId === id)!;
      const path = '/config?field=' + id;
      expect(paths(t(field.labelKey))).toContain(path);
      expect(paths(field.yamlKeys!.join('.'))).toContain(path);
    }
  }
});

test('search resolves policy fields, routing, request logging and legacy names without a plugin backend', () => {
  const index = consoleIndex(i18n.getFixedT('en'), false);
  for (const [query, path] of [
    ['Daybreak', '/config?field=apiKeys'],
    ['access.key-policies.quota', '/config?field=apiKeys'],
    ['access.quota-poll-interval', '/config?section=keys&edit=poll'],
    ['native harness', '/routing?edit=harness'],
    ['request logging', '/config?section=logging&edit=request-log'],
    ['Auth Files', '/auth-files'],
    ['dashboard', '/'],
    ['YAML', '/config?mode=source'],
    ['credential request retries', '/auth-files'],
    ['disabled models', '/auth-files/oauth-excluded'],
    ['TURN password', '/config?field=codexLiveMediaRelayICEServers'],
    ['Matching URL prefix', '/config?field=pluginStoreAuth'],
    ['server.tls.enable', '/config?field=tlsEnable'],
    ['plugins.enabled', '/config?field=pluginsEnabled'],
    ['Remote Management', '/config?field=rmAllowRemote'],
    ['Message positions', '/config?field=payloadReplaceRules'],
    ['Source Protocol', '/config?section=payload'],
    ['use max completion tokens', '/ai-providers'],
  ])
    expect({ query, path: searchConsole(index, query)[0]?.path }).toEqual({ query, path });
  expect(index.some((entry) => entry.path?.startsWith('/plugins'))).toBe(false);
  expect(searchConsole(index, 'language')[0]?.menu).toBe('language');
  expect(searchConsole(index, 'dark mode')[0]?.menu).toBe('theme');
  expect(
    searchConsole(index, 'quota')
      .slice(0, 3)
      .map((entry) => entry.label)
  ).toEqual(['Account quota', 'Quota poll interval', 'Quota caps']);
  expect(searchConsole(index, 'no such setting')).toEqual([]);
});
