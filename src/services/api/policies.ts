import { apiClient } from './client';
import { guardConfigConnection, isMissingConfigValue } from './configValue';

export type NativeHarness = Record<string, string[]>;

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
