import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { IconRefreshCw } from '@/components/ui/icons';
import type { HeaderMetaSegment } from '../uiState';
import styles from './ConfigHeader.module.scss';

export type ConfigHeaderProps = {
  title: string;
  meta: HeaderMetaSegment[];
  reloadDisabled: boolean;
  reloading: boolean;
  onReload: () => void;
  extraActions?: ReactNode;
};

/**
 * 配置面板头部：标题领衔 + ▍mono 遥测 meta 行 + 重载 ghost。
 * 保存动作不在头部常驻 —— 由 FloatingSaveBar 在 dirty 时承载。
 */
export function ConfigHeader({
  title,
  meta,
  reloadDisabled,
  reloading,
  onReload,
  extraActions,
}: ConfigHeaderProps) {
  const { t } = useTranslation();
  const toneClass: Record<HeaderMetaSegment['tone'], string> = {
    muted: styles.metaMuted,
    warning: styles.metaWarning,
    error: styles.metaError,
    ok: styles.metaOk,
  };

  return (
    <header className={styles.header}>
      <div className={styles.copy}>
        <h1 className={styles.title} data-reveal>
          {title}
        </h1>
        {meta.length > 0 && (
          <p className={styles.meta} data-reveal>
            {meta.map((segment, index) => (
              <Fragment key={segment.key}>
                {index > 0 ? (
                  <span className={styles.metaDot} aria-hidden="true">
                    ·
                  </span>
                ) : null}
                <span className={toneClass[segment.tone]}>
                  {segment.count !== undefined
                    ? t(segment.labelKey, { count: segment.count })
                    : t(segment.labelKey)}
                </span>
              </Fragment>
            ))}
          </p>
        )}
      </div>
      <div className={styles.actions} data-reveal>
        {extraActions}
        <button
          type="button"
          className={styles.ghostAction}
          onClick={onReload}
          disabled={reloadDisabled}
        >
          <IconRefreshCw size={14} className={reloading ? styles.spinning : undefined} />
          {t('config_management.reload')}
        </button>
      </div>
    </header>
  );
}
