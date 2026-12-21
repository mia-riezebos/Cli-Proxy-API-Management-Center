import { useEffect, useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useConfigStore, useModelsStore, useNotificationStore } from '@/stores';
import { getErrorMessage, isRecord } from '@/utils/helpers';

interface PolicyDialogProps<T, Draft> {
  title: string;
  width: number;
  read: () => Promise<{ value: T; save: (next: T) => Promise<void> }>;
  toDraft: (value: T) => Draft;
  serialize: (draft: Draft, original: T) => T;
  children: (draft: Draft, update: (next: Draft) => void) => ReactNode;
  onClose: () => void;
  onSaved?: () => void;
  stage?: { value: T; update: (next: T) => void };
}

/** One independently saved config field. Keep a rejected draft open for correction. */
export function PolicyDialog<T, Draft>({
  title,
  width,
  read,
  toDraft,
  serialize,
  children,
  onClose,
  onSaved,
  stage,
}: PolicyDialogProps<T, Draft>) {
  const { t } = useTranslation();
  const id = useId();
  const [editor, setEditor] = useState<
    | {
        value: T;
        save: (next: T) => Promise<void> | void;
        draft: Draft;
      }
    | undefined
  >(() => stage && { value: stage.value, draft: toDraft(stage.value), save: stage.update });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const showNotification = useNotificationStore((state) => state.showNotification);

  useEffect(() => {
    if (stage) return;
    let current = true;
    void read()
      .then((snapshot) => {
        if (current) setEditor({ ...snapshot, draft: toDraft(snapshot.value) });
      })
      .catch((err) => {
        if (current) setError(getErrorMessage(err, t('common.unknown_error')));
      });
    return () => {
      current = false;
    };
  }, [read, toDraft, t, stage]);

  useEffect(() => {
    const trigger = document.activeElement;
    return () => {
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);

  const save = async () => {
    if (!editor || saving) return;
    setSaving(true);
    setError('');
    try {
      await editor.save(serialize(editor.draft, editor.value));
      onClose();
      if (stage) return;
      useConfigStore.getState().clearCache();
      useModelsStore.getState().clearCache();
      showNotification(t('config_management.save_success'), 'success');
      onSaved?.();
    } catch (err) {
      setError(
        isRecord(err) && err.status === 412
          ? t('policies.conflict')
          : getErrorMessage(err, t('common.unknown_error'))
      );
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={saving}
      title={title}
      width={width}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={id} loading={saving} disabled={!editor}>
            {t(stage ? 'common.update' : 'common.save')}
          </Button>
        </>
      }
    >
      {editor ? (
        <form
          id={id}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <fieldset disabled={saving} style={{ border: 0, minWidth: 0, margin: 0, padding: 0 }}>
            {children(editor.draft, (draft) => setEditor({ ...editor, draft }))}
          </fieldset>
        </form>
      ) : (
        !error && t('common.loading')
      )}
      {error && (
        <div
          role="alert"
          className="error-box"
          ref={(node) => node?.scrollIntoView({ block: 'nearest' })}
        >
          {error}
        </div>
      )}
    </Modal>
  );
}
