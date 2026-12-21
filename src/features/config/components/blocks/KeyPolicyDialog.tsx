import { useCallback, useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PolicyDialog } from '@/components/common/PolicyDialog';
import { AutocompleteInput } from '@/components/ui/AutocompleteInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SelectionCheckbox } from '@/components/ui/SelectionCheckbox';
import { IconX } from '@/components/ui/icons';
import { providerLabel } from '@/features/dashboard/utils';
import { apiClient } from '@/services/api/client';
import { fetchKeyQuota, readKeyPolicies, type KeyPolicy } from '@/services/api/policies';
import { maskApiKey } from '@/utils/format';
import { getErrorMessage } from '@/utils/helpers';
import {
  applyPolicy,
  loadPolicyModels,
  permits,
  policyDraft,
  type PolicyDraft,
} from '../../keyPolicies';
import styles from './KeyPolicyDialog.module.scss';

const QUOTA_REFRESH_MS = 15_000;
type Quota = Awaited<ReturnType<typeof fetchKeyQuota>>;

interface KeyPolicyDialogProps {
  clientKey: string;
  onClose: () => void;
  onSaved: () => void;
  stage?: { value: KeyPolicy[]; update: (next: KeyPolicy[]) => void };
}

/** New and rotated keys need a joint save with access.api-keys. */
export function KeyPolicyDialog({ clientKey, ...props }: KeyPolicyDialogProps) {
  const { t } = useTranslation();
  const toDraft = useCallback(
    (policies: KeyPolicy[]) => policyDraft(policies, clientKey),
    [clientKey]
  );
  return (
    <PolicyDialog
      {...props}
      title={t('key_policy.title', { key: maskApiKey(clientKey) })}
      width={640}
      read={readKeyPolicies}
      toDraft={toDraft}
      serialize={applyPolicy}
    >
      {(draft, update) => <PolicyFields draft={draft} update={update} />}
    </PolicyDialog>
  );
}

function PolicyFields({
  draft,
  update,
}: {
  draft: PolicyDraft;
  update: (next: PolicyDraft) => void;
}) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const [quota, setQuota] = useState<Quota>();
  const [catalog, setCatalog] = useState<Awaited<ReturnType<typeof loadPolicyModels>>>();
  const [quotaError, setQuotaError] = useState('');
  const [catalogError, setCatalogError] = useState('');
  const { key, providers, models, caps } = draft;

  useEffect(() => {
    let cancelled = false;
    let timer: number;
    const revision = apiClient.getConnectionRevision();
    const current = () => !cancelled && revision === apiClient.getConnectionRevision();
    void loadPolicyModels()
      .then((result) => {
        if (current()) setCatalog(result);
      })
      .catch((err) => {
        if (current()) setCatalogError(getErrorMessage(err, t('common.unknown_error')));
      });
    const refresh = async () => {
      if (!current()) return;
      try {
        const result = await fetchKeyQuota(key);
        if (!current()) return;
        setQuota(result);
        setQuotaError('');
      } catch (err) {
        if (current()) setQuotaError(getErrorMessage(err, t('common.unknown_error')));
      }
      if (current()) timer = window.setTimeout(refresh, QUOTA_REFRESH_MS);
    };
    void refresh();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key, t]);

  const available = [
    ...new Set([
      ...(catalog?.providers ?? []),
      ...(quota ?? []).map((item) => item.provider),
      ...providers,
    ]),
  ].sort();
  const options = catalog?.options(providers) ?? [];
  const rows = models.length ? models : [''];
  const times = new Intl.DateTimeFormat(i18n.language, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <div className={styles.fields}>
      <Input
        label={t('key_policy.name')}
        value={draft.name}
        onChange={(event) => update({ ...draft, name: event.target.value })}
      />
      <div role="group" aria-labelledby={id + '-providers'}>
        <div className={styles.heading} id={id + '-providers'}>
          {t('key_policy.providers')}
        </div>
        <div className={styles.providers}>
          <SelectionCheckbox
            label={t('key_policy.all')}
            checked={!providers.length}
            onChange={(checked) => update({ ...draft, providers: checked ? [] : available })}
          />
          {available.map((provider) => (
            <SelectionCheckbox
              key={provider}
              label={providerLabel(provider, provider)}
              checked={providers.includes(provider)}
              onChange={(checked) =>
                update({
                  ...draft,
                  providers: checked
                    ? [...providers, provider]
                    : providers.filter((name) => name !== provider),
                })
              }
            />
          ))}
        </div>
      </div>

      <div className={styles.models}>
        <div className={styles.modelHeading}>
          <label className={styles.heading} htmlFor={id + '-model-0'}>
            {t('key_policy.models')}
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!models[models.length - 1]?.trim()}
            onClick={() => update({ ...draft, models: [...models, ''] })}
          >
            {t('key_policy.add_model')}
          </Button>
        </div>
        {rows.map((model, index) => (
          <div key={index} className={styles.model}>
            <AutocompleteInput
              id={id + '-model-' + index}
              value={model}
              placeholder={t(
                !index && rows.length === 1 ? 'key_policy.all_models' : 'key_policy.pattern'
              )}
              options={options}
              onChange={(value) =>
                update({ ...draft, models: rows.map((old, i) => (i === index ? value : old)) })
              }
            />
            {(index > 0 || model) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={t('key_policy.remove', { model })}
                onClick={() => update({ ...draft, models: models.filter((_, i) => i !== index) })}
              >
                <IconX size={16} />
              </Button>
            )}
          </div>
        ))}
        {catalogError && (
          <div role="alert" className="error-box">
            {catalogError}
          </div>
        )}
      </div>

      {!quota && !quotaError && t('common.loading')}
      {quotaError && (
        <div role="alert" className="error-box">
          {quotaError}
        </div>
      )}
      {quota
        ?.filter((item) => permits(providers, item.provider))
        .map(({ provider, cappable, reason, windows }) => {
          const label = providerLabel(provider, provider);
          return (
            <section className={styles.pool} key={provider} aria-label={label}>
              <div className={styles.poolTitle}>
                <strong>{label}</strong>
                <span>
                  {cappable
                    ? t('key_policy.cap')
                    : reason === 'no utilization signal'
                      ? t('key_policy.no_signal')
                      : reason}
                </span>
              </div>
              {cappable &&
                windows.map(({ window, consumed, reset }) => {
                  const period = t('key_policy.' + window);
                  const value = caps[provider]?.[window] ?? '';
                  const limit = value === '' ? 100 : Number(value);
                  const used = consumed === undefined ? '—' : consumed + '%';
                  const reached = consumed !== undefined && consumed >= limit;
                  return (
                    <div key={window} className={styles.window}>
                      <div className={styles.usage}>
                        <div className={styles.details}>
                          <span>
                            {period} · <strong>{used}</strong>
                            {value !== '' && ' / ' + value + '%'}
                          </span>
                          {reset && (
                            <time dateTime={reset}>
                              {t('key_policy.reset', { time: times.format(new Date(reset)) })}
                            </time>
                          )}
                        </div>
                        <progress
                          aria-label={label + ' · ' + period}
                          max={limit > 0 ? limit : 1}
                          value={limit === 0 ? 1 : (consumed ?? 0)}
                          className={reached ? styles.reached : undefined}
                        />
                      </div>
                      <Input
                        type="number"
                        step="any"
                        min={0}
                        max={100}
                        inputMode="decimal"
                        value={value}
                        aria-label={t('key_policy.cap_label', { provider: label, period })}
                        placeholder={t('key_policy.none')}
                        onChange={(event) =>
                          update({
                            ...draft,
                            caps: {
                              ...caps,
                              [provider]: { ...caps[provider], [window]: event.target.value },
                            },
                          })
                        }
                      />
                    </div>
                  );
                })}
            </section>
          );
        })}
    </div>
  );
}
