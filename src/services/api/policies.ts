import { apiClient } from './client';
import { guardConfigConnection, isMissingConfigValue } from './configValue';

export type NativeHarness = Record<string, string[]>;
export const windows = ['5h', 'weekly'] as const;
export type QuotaWindow = (typeof windows)[number];
type Windows<T> = Partial<Record<QuotaWindow, T>>;

export interface KeyPolicy {
  key: string;
  name?: string;
  providers?: string[];
  models?: string[];
  quota?: Record<string, Windows<number>>;
}

interface Pool {
  cappable: boolean;
  accounts?: number;
  reason?: string;
  windows?: Windows<{ pool_utilization: number; resets_at?: string | null }>;
}

interface KeyQuota {
  providers: Record<string, Pool>;
  keys: {
    name: string;
    key_masked: string;
    has_policy: boolean;
    usage: Record<
      string,
      Windows<{ consumed: number; cap: number | null; resets_at?: string | null }>
    >;
  }[];
}

/** Match config.MaskKey. Never attribute a colliding mask to the wrong key. */
export function quotaForKey(report: KeyQuota, key: string) {
  const dash = key.indexOf('-');
  const prefix = dash >= 0 && dash < key.length - 4 ? key.slice(0, dash + 1) : '';
  const masked = key.length > 4 ? prefix + '…' + key.slice(-4) : '…';
  const matches = report.keys.filter((entry) => entry.key_masked === masked);
  const usage = matches.length === 1 ? matches[0].usage : undefined;
  return Object.entries(report.providers).map(([provider, pool]) => ({
    provider,
    cappable: pool.cappable,
    reason: pool.reason,
    windows: windows.map((window) => {
      const current = usage?.[provider]?.[window];
      return {
        window,
        consumed: current?.consumed ?? (usage ? 0 : undefined),
        cap: current?.cap,
        reset: current?.resets_at || pool.windows?.[window]?.resets_at,
      };
    }),
  }));
}

/** Read current consumption independently of the policy draft. */
export async function fetchKeyQuota(key: string) {
  return quotaForKey(await apiClient.get<KeyQuota>('/key-quota'), key);
}

/** ConfigV8 returns the value directly. PUT replaces it and only acknowledges success. */
function policyField<T>(section: string, field: string, empty: T) {
  const path = '/config/' + section + '/' + field;
  return async () => {
    const assertConnection = guardConfigConnection();
    const response = await apiClient.getRaw(path).catch(async (error: unknown) => {
      if (!isMissingConfigValue(error)) throw error;
      // A missing field has no ETag. Read its parent document before creating it.
      assertConnection();
      const { data, headers } = await apiClient.getRaw('/config');
      return { data: data[section]?.[field] ?? empty, headers };
    });
    assertConnection();
    const etag = response.headers.etag;
    const value: T = response.data ?? empty;
    return {
      value,
      async save(value: T) {
        assertConnection();
        await apiClient.put(path, value, { headers: etag ? { 'If-Match': etag } : {} });
        assertConnection();
      },
    };
  };
}

export const readNativeHarness = policyField<NativeHarness>('routing', 'native-harness', {});
export const readKeyPolicies = policyField<KeyPolicy[]>('access', 'key-policies', []);
