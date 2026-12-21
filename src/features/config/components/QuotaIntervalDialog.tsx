import { useTranslation } from 'react-i18next';
import { PolicyDialog } from '@/components/common/PolicyDialog';
import { Input } from '@/components/ui/Input';
import { readQuotaPollInterval } from '@/services/api/policies';

/** Save the server's polling interval independently of the key list. */
export function QuotaIntervalDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <PolicyDialog<number, string>
      title={t('console.poll')}
      width={420}
      read={readQuotaPollInterval}
      toDraft={String}
      serialize={Number}
      onClose={onClose}
      onSaved={onSaved}
    >
      {(value, update) => (
        <Input
          type="number"
          label={t('console.seconds')}
          required
          min={1}
          step={1}
          value={value}
          onChange={(event) => update(event.target.value)}
        />
      )}
    </PolicyDialog>
  );
}
