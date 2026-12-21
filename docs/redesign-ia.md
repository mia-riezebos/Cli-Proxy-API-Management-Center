# Finding a setting

Start with the object you want to change. **Access** controls clients. **Upstream** manages the accounts and providers CPA calls. **Routing** controls how requests reach them. **Activity** shows what happened. **System** manages the proxy and console.

The sidebar links directly to the forms. Search from any signed-in screen by page, setting, config path or record field. For a setting that belongs to a specific key, account or provider, choose the record in its editor. Search never indexes credentials. Form pages share a single draft and YAML editor. Common settings remains a shortcut to the same fields.

## Old → new

| Previous location | Destination | Hash route |
| --- | --- | --- |
| Login | Login | `/login` |
| Config Panel → Common or Connectivity → API keys | Access → Client keys → Policy (name, providers, models, caps, Daybreak) | `/config?section=keys`, also `/api-keys` |
| New key quota polling interval | Access → Client keys → Quota poll interval | `/config?section=keys` |
| Auth Files | Upstream → Accounts | `/auth-files` |
| OAuth Login | Upstream → OAuth login | `/oauth` |
| AI Providers | Upstream → Providers | `/ai-providers` |
| Quick Start or APIKey.fun | Upstream → Quick start or APIKey.fun | `/quick-start` |
| Quota Management | Upstream → Account quota | `/quota` |
| Config Panel → Advanced (catalogs, OAuth, provider overrides, headers) | Upstream → Provider settings | `/config?section=advanced` |
| Routing, including Native harness | Routing → Routing board | `/routing` |
| Auth Files → OAuth model aliases | Routing → Model aliases | `/auth-files/oauth-model-alias` |
| Auth Files → Excluded models | Routing → Excluded models | `/auth-files/oauth-excluded` |
| Config Panel → Network | Routing → Request settings | `/config?section=network` |
| Config Panel → Streaming | Routing → Streaming | `/config?section=streaming` |
| Config Panel → Payload | Routing → Payload rules | `/config?section=payload` |
| Dashboard | Activity → Usage | `/` or `/dashboard` |
| Logs Viewer | Activity → Logs | `/logs` |
| Config Panel → Logging, System → version taps | Activity → Log settings, including request logging | `/config?section=logging` |
| Config Panel → Common | System → Common settings | `/config?section=common` |
| Config Panel → Connectivity (server, TLS, management, discovery) | System → Server | `/config?section=connectivity` |
| Config Panel → Advanced → Plugins | System → Plugin settings | `/config?section=extensions` |
| Plugins, Plugin Store | System → Plugins → Installed or Store | `/plugins`, `/plugins?view=store`, `/plugin-store` |
| Plugin pages | Plugin menus when supported | `/plugin-pages/:pluginId/:menuIndex` |
| Config Panel → Source | Any form → YAML | `/config?mode=source` |
| Config Panel, Settings, field links | Last form or requested setting | `/config`, `/settings`, `/config?field={id}` |
| System Information | System → System information | `/system` |
| Global toolbar | Search, refresh, language, theme, logout and sidebar controls | All signed-in pages |

The [inventory](redesign-inventory.md) breaks down the individual settings, record actions and API calls behind each row.
