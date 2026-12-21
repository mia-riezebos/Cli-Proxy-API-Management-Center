import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePageTransitionLayer } from '@/components/common/PageTransitionLayer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useRevealGroup } from '@/hooks/motion';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useVisualConfig } from '@/hooks/useVisualConfig';
import { configDraftErrorMessage } from './configDraftError';
import { useAuthStore, useNotificationStore, useThemeStore } from '@/stores';
import {
  CONFIG_MODE_STORAGE_KEY,
  CONFIG_SECTION_STORAGE_KEY,
  LEGACY_EDITOR_MODE_STORAGE_KEY,
  type ConfigEditorMode,
  type ConfigTabId,
} from './constants';
import {
  CONFIG_FIELD_COUNT,
  buildHeaderMeta,
  countSectionErrors,
  countTotalErrors,
  readSavedMode,
  readSavedSection,
  resolveDirtyTabs,
  resolveStatus,
} from './uiState';
import { findConfigFieldById } from './searchIndex';
import {
  blockingVisualParseError,
  shouldReloadVisualDraft,
  useConfigDocument,
} from './hooks/useConfigDocument';
import { useFieldJump } from './hooks/useFieldJump';
import { useSourceSearch } from './hooks/useSourceSearch';
import { ConfigHeader } from './components/ConfigHeader';
import { KeyPolicyDialog } from './components/blocks/KeyPolicyDialog';
import { Button } from '@/components/ui/Button';
import { ApiKeysField } from './components/fields/sharedFields';
import { SectionCard } from './components/SectionCard';
import { SectionExtensions } from './components/sections/SectionExtensions';
import { RequestLogDialog } from './components/RequestLogDialog';
import { QuotaIntervalDialog } from './components/QuotaIntervalDialog';
import { ConfigTabs } from './components/ConfigTabs';
import { DiffModal } from './components/DiffModal';
import { FloatingSaveBar } from './components/FloatingSaveBar';
import { ModeSwitch } from './components/ModeSwitch';
import { SourcePanel, SourceSearchBar } from './components/SourcePanel';
import { SectionAdvanced } from './components/sections/SectionAdvanced';
import { SectionCommon } from './components/sections/SectionCommon';
import { SectionConnectivity } from './components/sections/SectionConnectivity';
import { SectionLogging } from './components/sections/SectionLogging';
import { SectionNetwork } from './components/sections/SectionNetwork';
import { SectionPayload } from './components/sections/SectionPayload';
import { SectionStreaming } from './components/sections/SectionStreaming';
import styles from './ConfigPage.module.scss';

/** 首载入场预算：卡片延迟 0.28s + 0.45s 动画，之后关闭 animateIn，切 tab 不再重播。 */
const ENTRANCE_BUDGET_MS = 800;

export function ConfigPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const requestedFieldEntry = useMemo(() => {
    const fieldId = new URLSearchParams(location.search).get('field');
    return findConfigFieldById(fieldId);
  }, [location.search]);
  const params = new URLSearchParams(location.search);
  const requestedSection =
    requestedFieldEntry?.sectionId ??
    (params.has('section') ? readSavedSection(params.get('section')) : null);
  const requestedMode =
    params.get('mode') === 'source' ? 'source' : requestedSection ? 'visual' : null;
  const [requestLogOpen, setRequestLogOpen] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const pageTransitionLayer = usePageTransitionLayer();
  const isCurrentLayer = pageTransitionLayer ? pageTransitionLayer.isCurrentLayer : true;
  const showNotification = useNotificationStore((state) => state.showNotification);
  const connectionStatus = useAuthStore((state) => state.connectionStatus);
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const revealRef = useRevealGroup<HTMLDivElement>();

  const {
    visualValues,
    visualDirty,
    visualDirtyFields,
    visualParseError,
    visualValidationErrors,
    visualHasPayloadValidationErrors,
    loadVisualValuesFromYaml,
    rebaseVisualValuesFromYaml,
    applyVisualChangesToYaml,
    setVisualValues,
  } = useVisualConfig();

  const [mode, setMode] = useState<ConfigEditorMode>(
    () => requestedMode ?? readSavedMode(localStorage.getItem(CONFIG_MODE_STORAGE_KEY))
  );
  const [activeSection, setActiveSection] = useState<ConfigTabId>(
    () => requestedSection ?? readSavedSection(localStorage.getItem(CONFIG_SECTION_STORAGE_KEY))
  );
  const handledLocation = useRef<string | null>(null);
  // 首载入场：挂载后一个预算周期内为 true；此后切 tab 新挂载的卡片不再播入场。
  const [animateCards, setAnimateCards] = useState(true);
  const [policyKey, setPolicyKey] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setAnimateCards(false), ENTRANCE_BUDGET_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // 旧「简单/完整」双模式已退役，清掉遗留的持久化键。
  useEffect(() => {
    localStorage.removeItem(LEGACY_EDITOR_MODE_STORAGE_KEY);
  }, []);

  const doc = useConfigDocument({
    mode,
    visualDirty,
    visualParseError,
    loadVisualValuesFromYaml,
    rebaseVisualValuesFromYaml,
    applyVisualChangesToYaml,
  });
  const sourceSearch = useSourceSearch();

  const disableControls = connectionStatus !== 'connected';
  const blockingParseError = blockingVisualParseError(mode, doc.sourceDirty, visualParseError);
  const hasVisualValidationErrors =
    mode === 'visual' &&
    (Object.values(visualValidationErrors).some(Boolean) || visualHasPayloadValidationErrors);

  const unsavedChangesDialog = useMemo(
    () => ({
      title: t('common.unsaved_changes_title'),
      message: t('common.unsaved_changes_message'),
      confirmText: t('common.confirm'),
      cancelText: t('common.cancel'),
    }),
    [t]
  );

  useUnsavedChangesGuard({
    enabled: isCurrentLayer,
    shouldBlock: ({ currentLocation, nextLocation }) =>
      doc.isDirty && currentLocation.pathname !== nextLocation.pathname,
    dialog: unsavedChangesDialog,
  });

  // YAML 解析失败：切换到源码模式；修复后仍可重试进入可视化模式。
  useEffect(() => {
    if (mode !== 'visual' || !visualParseError) return;

    setMode('source');
    localStorage.setItem(CONFIG_MODE_STORAGE_KEY, 'source');
    showNotification(
      t('config_management.visual_mode_unavailable_detail', { message: visualParseError }),
      'error'
    );
  }, [mode, showNotification, t, visualParseError]);

  // 可视化 ↔ 源码切换的 dirty 交接：
  // → 源码：物化可视化脏字段供查看，但不把同步动作记作用户源码编辑；
  // → 可视化：源码草稿必须先保存或放弃；纯查看源码往返保留字段级 dirty。
  const handleModeChange = useCallback(
    (nextMode: ConfigEditorMode) => {
      if (nextMode === mode) return;
      if (nextMode === 'visual' && doc.sourceDirty) {
        showNotification(t('config_management.source_changes_before_visual'), 'warning');
        return;
      }

      if (nextMode === 'source') {
        if (visualDirty) {
          // content may be an earlier local source preview, not a server readback.
          try {
            const nextContent = applyVisualChangesToYaml(doc.content, 'draft');
            if (nextContent !== doc.content) doc.syncContentFromVisual(nextContent);
          } catch (error) {
            showNotification(configDraftErrorMessage(t, error), 'error');
            return;
          }
        }
      } else if (shouldReloadVisualDraft(doc.sourceDirty, visualParseError)) {
        const result = loadVisualValuesFromYaml(doc.content);
        if (!result.ok) {
          showNotification(
            t('config_management.visual_mode_unavailable_detail', { message: result.error }),
            'error'
          );
          return;
        }
      }

      setMode(nextMode);
      localStorage.setItem(CONFIG_MODE_STORAGE_KEY, nextMode);
    },
    [
      applyVisualChangesToYaml,
      doc,
      loadVisualValuesFromYaml,
      mode,
      showNotification,
      t,
      visualDirty,
      visualParseError,
    ]
  );

  const handleSectionChange = useCallback((sectionId: ConfigTabId) => {
    setActiveSection(sectionId);
    localStorage.setItem(CONFIG_SECTION_STORAGE_KEY, sectionId);
  }, []);

  const { jumpToField } = useFieldJump({
    values: visualValues,
    setActiveSection: handleSectionChange,
  });

  useEffect(() => {
    // Direct hash edits can reuse the browser's default history key.
    const destination = location.key + location.search;
    if (
      !isCurrentLayer ||
      pageTransitionLayer?.isAnimating ||
      doc.loading ||
      handledLocation.current === destination
    )
      return;
    handledLocation.current = destination;
    if (!requestedMode) return;
    if (requestedMode !== mode) handleModeChange(requestedMode);
    if (requestedMode === 'visual' && doc.sourceDirty) {
      void navigate('/config?section=' + activeSection + '&mode=source', { replace: true });
      return;
    }
    if (requestedMode !== 'visual' || doc.sourceDirty || visualParseError) return;
    if (requestedSection) handleSectionChange(requestedSection);
    if (requestedFieldEntry) jumpToField(requestedFieldEntry);
    else revealRef.current?.scrollIntoView({ block: 'start' });
    const editor = new URLSearchParams(location.search).get('edit');
    setPollOpen(editor === 'poll');
    setRequestLogOpen(editor === 'request-log');
  }, [
    activeSection,
    navigate,
    doc.loading,
    doc.sourceDirty,
    handleModeChange,
    handleSectionChange,
    isCurrentLayer,
    jumpToField,
    pageTransitionLayer?.isAnimating,
    location.key,
    location.search,
    mode,
    requestedFieldEntry,
    requestedMode,
    requestedSection,
    revealRef,
    visualParseError,
  ]);

  const openSection = (section: ConfigTabId) => navigate('/config?section=' + section);

  const errorCounts = useMemo(
    () => countSectionErrors(visualValidationErrors, visualHasPayloadValidationErrors),
    [visualHasPayloadValidationErrors, visualValidationErrors]
  );
  const dirtyTabs = useMemo(() => resolveDirtyTabs(visualDirtyFields), [visualDirtyFields]);
  const totalErrors = useMemo(
    () => countTotalErrors(visualValidationErrors, visualHasPayloadValidationErrors),
    [visualHasPayloadValidationErrors, visualValidationErrors]
  );

  const status = resolveStatus({
    disconnected: disableControls,
    loading: doc.loading,
    loadFailed: Boolean(doc.error),
    yamlError: Boolean(blockingParseError),
    validationBlocked: hasVisualValidationErrors,
    saving: doc.saving,
    dirty: doc.isDirty,
  });
  const headerMeta = buildHeaderMeta({
    fieldCount: CONFIG_FIELD_COUNT,
    status,
    dirtyCount: visualDirtyFields.size,
    sourceDirty: doc.sourceDirty,
    errorCount: mode === 'visual' ? totalErrors : 0,
  });

  const saveDisabled =
    disableControls ||
    doc.loading ||
    doc.saving ||
    !doc.isDirty ||
    doc.diffModalOpen ||
    Boolean(blockingParseError) ||
    hasVisualValidationErrors;

  const sectionProps = {
    values: visualValues,
    validationErrors: visualValidationErrors,
    disabled:
      disableControls || doc.loading || doc.saving || doc.diffModalOpen || doc.recoveryRequired,
    animateIn: animateCards,
    onChange: setVisualValues,
    onEditPolicy: setPolicyKey,
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'keys':
        return (
          <SectionCard>
            <ApiKeysField {...sectionProps} onEditPoll={() => setPollOpen(true)} />
          </SectionCard>
        );
      case 'extensions':
        return <SectionExtensions {...sectionProps} />;
      case 'common':
        return <SectionCommon {...sectionProps} />;
      case 'connectivity':
        return <SectionConnectivity {...sectionProps} />;
      case 'network':
        return <SectionNetwork {...sectionProps} />;
      case 'logging':
        return (
          <>
            <SectionLogging {...sectionProps} />
            <div>
              <Button
                variant="secondary"
                size="sm"
                disabled={sectionProps.disabled}
                onClick={() => setRequestLogOpen(true)}
              >
                {t('basic_settings.request_log_title')}
              </Button>
            </div>
          </>
        );
      case 'streaming':
        return <SectionStreaming {...sectionProps} />;
      case 'advanced':
        return <SectionAdvanced {...sectionProps} />;
      case 'payload':
        return <SectionPayload {...sectionProps} />;
    }
  };

  return (
    <div className={styles.page} ref={revealRef}>
      <ConfigHeader
        title={mode === 'source' ? 'YAML' : t('console.' + activeSection)}
        meta={headerMeta.filter(({ key }) => key !== 'synced' && key !== 'fields')}
        extraActions={
          <ModeSwitch
            mode={mode}
            disabled={doc.saving || doc.loading || doc.diffModalOpen || doc.recoveryRequired}
            onChange={(next) => {
              if (next === 'visual' && doc.sourceDirty) return handleModeChange(next);
              void navigate(
                '/config?section=' + activeSection + (next === 'source' ? '&mode=source' : '')
              );
            }}
          />
        }
        reloadDisabled={doc.loading || doc.saving}
        reloading={doc.loading}
        onReload={doc.handleReload}
      />

      {doc.error && (
        <div className="error-box" role="alert">
          {doc.error}
        </div>
      )}
      {!doc.error && blockingParseError && (
        <div className="error-box" role="alert">
          {t('config_management.visual_mode_unavailable_detail', { message: blockingParseError })}
        </div>
      )}

      {mode === 'source' && (
        <SourceSearchBar search={sourceSearch} disabled={disableControls || doc.loading} />
      )}

      {mode === 'visual' ? (
        <>
          {(dirtyTabs.size > 0 || totalErrors > 0) && (
            <div className={styles.tabsRow} data-reveal>
              <ConfigTabs
                active={activeSection}
                errorCounts={errorCounts}
                dirtyTabs={dirtyTabs}
                disabled={doc.saving || doc.loading}
                onChange={openSection}
              />
            </div>
          )}
          <div className={styles.panel}>{renderActiveSection()}</div>
        </>
      ) : (
        <SourcePanel
          search={sourceSearch}
          value={doc.content}
          onChange={doc.handleChange}
          theme={resolvedTheme}
          editable={!disableControls && !doc.loading && !doc.saving && !doc.diffModalOpen}
        />
      )}

      <FloatingSaveBar
        visible={isCurrentLayer && doc.isDirty}
        statusText={t(
          doc.recoveryRequired
            ? 'config_management.precise_save_recovery_required'
            : isMobile
              ? status.shortLabelKey
              : status.labelKey
        )}
        statusTone={status.tone}
        saving={doc.saving}
        saveDisabled={saveDisabled}
        discardDisabled={doc.loading || doc.saving}
        onSave={doc.handleSave}
        onDiscard={doc.handleDiscard}
      />

      {requestLogOpen && (
        <RequestLogDialog
          onClose={() => setRequestLogOpen(false)}
          onSaved={doc.isDirty ? undefined : doc.loadConfig}
        />
      )}
      {pollOpen && !disableControls && (
        <QuotaIntervalDialog
          onClose={() => setPollOpen(false)}
          onSaved={doc.isDirty ? undefined : doc.loadConfig}
        />
      )}
      {policyKey && !disableControls && (
        <KeyPolicyDialog
          clientKey={policyKey}
          onClose={() => setPolicyKey(null)}
          onSaved={doc.loadConfig}
          stage={
            doc.isDirty
              ? {
                  value: visualValues.keyPolicies,
                  update: (keyPolicies) => setVisualValues({ keyPolicies }),
                }
              : undefined
          }
        />
      )}

      <DiffModal
        open={doc.diffModalOpen}
        original={doc.serverYaml}
        modified={doc.mergedYaml}
        onConfirm={doc.handleConfirmSave}
        onCancel={doc.closeDiff}
        loading={doc.saving}
      />
    </div>
  );
}
