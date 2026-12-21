import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { PolicyDialog } from '@/components/common/PolicyDialog';
import { SelectionCheckbox } from '@/components/ui/SelectionCheckbox';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { readNativeHarness, type NativeHarness } from '@/services/api/policies';
import type { RoutingMember } from '@/types/routing';
import { formats, harnessMap, harnessRows } from '../nativeHarness';
import styles from './NativeHarnessDialog.module.scss';

/** Edit the inbound formats independently of the routing board's priority draft. */
export function NativeHarnessDialog({
  members,
  onClose,
}: {
  members: RoutingMember[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const toDraft = useCallback((rules: NativeHarness) => harnessRows(rules, members), [members]);

  return (
    <PolicyDialog
      title={t('policies.harness')}
      width={880}
      read={readNativeHarness}
      toDraft={toDraft}
      serialize={harnessMap}
      onClose={onClose}
    >
      {(rows, update) => (
        <div className={styles.matrix}>
          <div className={styles.head} aria-hidden="true">
            <span>{t('policies.provider')}</span>
            {formats.map((format) => (
              <span key={format}>{format}</span>
            ))}
          </div>
          {rows.map((row) => {
            const { provider, restricted, allowed } = row;
            const change = (patch: Partial<typeof row>) =>
              update(rows.map((item) => (item === row ? { ...row, ...patch } : item)));
            return (
              <div key={provider} role="group" aria-label={provider} className={styles.row}>
                <div className={styles.provider}>
                  <strong>{provider}</strong>
                  <ToggleSwitch
                    checked={restricted}
                    ariaLabel={t('policies.restrict', { provider })}
                    label={t(
                      !restricted
                        ? 'policies.unrestricted'
                        : allowed.length
                          ? 'policies.restricted'
                          : 'policies.blocked'
                    )}
                    onChange={(restricted) => change({ restricted })}
                  />
                </div>
                {formats.map((format) => (
                  <SelectionCheckbox
                    key={format}
                    className={styles.choice}
                    labelClassName={styles.format}
                    label={format}
                    ariaLabel={provider + ' · ' + format}
                    disabled={!restricted}
                    checked={!restricted || allowed.includes(format)}
                    onChange={(checked) =>
                      change({
                        allowed: checked
                          ? [...allowed, format]
                          : allowed.filter((item) => item !== format),
                      })
                    }
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}
    </PolicyDialog>
  );
}
