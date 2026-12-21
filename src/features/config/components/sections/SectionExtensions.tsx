import { useTranslation } from 'react-i18next';
import type { ConfigSectionProps } from '../../types';
import { SectionCard } from '../SectionCard';
import {
  BlockSetting,
  FieldStack,
  SettingCell,
  SettingList,
  ToggleSetting,
} from '../fields/FieldPrimitives';
import { PluginStoreAuthEditor } from '../blocks/PluginStoreAuthEditor';
import { StringListEditor } from '../blocks/StringListEditor';

/** Plugin discovery and store credentials apply across installed plugins. */
export function SectionExtensions({ values, disabled, onChange }: ConfigSectionProps) {
  const { t } = useTranslation();
  return (
    <SectionCard>
      <FieldStack>
        <SettingList>
          <ToggleSetting
            fieldId="pluginsEnabled"
            label={t('config_management.visual.sections.system.plugins_enabled')}
            description={t('config_management.visual.sections.system.plugins_enabled_desc')}
            checked={values.pluginsEnabled}
            disabled={disabled}
            onChange={(pluginsEnabled) => onChange({ pluginsEnabled })}
          />
        </SettingList>

        <SettingList
          title={t('config_management.visual.sections.system.plugin_store_sources')}
          description={t('config_management.visual.sections.system.plugin_store_sources_desc')}
        >
          <BlockSetting
            fieldId="pluginStoreSources"
            label={t('config_management.visual.sections.system.plugin_store_sources_label')}
          >
            <StringListEditor
              value={values.pluginStoreSources}
              disabled={disabled}
              placeholder={t(
                'config_management.visual.sections.system.plugin_store_sources_placeholder'
              )}
              inputAriaLabel={t(
                'config_management.visual.sections.system.plugin_store_sources_label'
              )}
              onChange={(pluginStoreSources) => onChange({ pluginStoreSources })}
            />
          </BlockSetting>
        </SettingList>

        <SettingList
          title={t('config_management.visual.sections.system.plugin_store_auth')}
          // 凭据处理：只填环境变量名、不填真实 token——常驻在组标题下。
          description={t('config_management.visual.sections.system.plugin_store_auth_hint')}
          keepDescriptionVisible
        >
          <SettingCell fieldId="pluginStoreAuth">
            <PluginStoreAuthEditor
              value={values.pluginStoreAuth}
              disabled={disabled}
              onChange={(pluginStoreAuth) => onChange({ pluginStoreAuth })}
            />
          </SettingCell>
        </SettingList>
      </FieldStack>
    </SectionCard>
  );
}
