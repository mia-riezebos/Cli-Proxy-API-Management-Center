import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { useAuthStore, useConfigStore, useNotificationStore } from '@/stores';
import { apiClient, configApi } from '@/services/api';

/** Shared by Log settings and the version shortcut in System information. */
export function RequestLogDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { t } = useTranslation();
  const config = useConfigStore((state) => state.config);
  const connectionStatus = useAuthStore((state) => state.connectionStatus);
  const updateConfigValue = useConfigStore((state) => state.updateConfigValue);
  const showNotification = useNotificationStore((state) => state.showNotification);
  const [draft, setRequestLogDraft] = useState<boolean>();
  const [requestLogSaving, setRequestLogSaving] = useState(false);
  const requestLogEnabled = config?.requestLog ?? false;
  const requestLogDraft = draft ?? requestLogEnabled;
  const requestLogDirty = requestLogDraft !== requestLogEnabled;
  const canEditRequestLog = connectionStatus === 'connected' && Boolean(config);

  const handleRequestLogSave = async () => {
    if (!canEditRequestLog) return;
    if (!requestLogDirty) {
      onClose();
      return;
    }

    const revision = apiClient.getConnectionRevision();
    setRequestLogSaving(true);

    try {
      await configApi.updateRequestLog(requestLogDraft);
      if (revision !== apiClient.getConnectionRevision()) return;
      updateConfigValue('request-log', requestLogDraft);
      showNotification(t('notification.request_log_updated'), 'success');
      onClose();
      onSaved?.();
    } catch (error: unknown) {
      if (revision !== apiClient.getConnectionRevision()) return;
      const message =
        error instanceof Error ? error.message : typeof error === 'string' ? error : '';
      showNotification(
        `${t('notification.update_failed')}${message ? `: ${message}` : ''}`,
        'error'
      );
    } finally {
      setRequestLogSaving(false);
    }
  };

  return (
    <Modal
      open
      closeDisabled={requestLogSaving}
      onClose={onClose}
      title={t('basic_settings.request_log_title')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={requestLogSaving}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleRequestLogSave}
            loading={requestLogSaving}
            disabled={!canEditRequestLog || !requestLogDirty}
          >
            {t('common.save')}
          </Button>
        </>
      }
    >
      <div className="request-log-modal">
        <div className="status-badge warning">{t('basic_settings.request_log_warning')}</div>
        <ToggleSwitch
          label={t('basic_settings.request_log_enable')}
          labelPosition="left"
          checked={requestLogDraft}
          disabled={!canEditRequestLog || requestLogSaving}
          onChange={(value) => {
            setRequestLogDraft(value);
          }}
        />
      </div>
    </Modal>
  );
}
