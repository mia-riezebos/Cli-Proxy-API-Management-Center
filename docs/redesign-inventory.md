# Console inventory at 2eba684

Use the [destination map](redesign-ia.md) to check these workflows. Paths follow the hash. The shell preserves refresh all, theme (automatic, white, light, dark), seven languages, logout, drawer, collapse shortcut, account count, plugin menus and unsaved-change prompts.

## Routes and actions

| Route | Work to preserve |
| --- | --- |
| `/login` | Detect or override the server, show or hide the management key, remember, connect, restore, handle bad credentials and incompatible versions. |
| `/`, `/dashboard` | Connection and version, request window, throughput, success and failure, key and credential counts, provider health, routing strategy, refresh, shortcuts. |
| `/quick-start`, `/ai-providers` | APIKey.fun setup and usage, list, filter, switch brand/layout, create, edit, duplicate where supported, enable, disable, delete, fetch/select models, test connectivity, manage groups and individual keys. Subpaths redirect to their parent. |
| `/auth-files` | Search, provider/status filters, sort, display, pagination, select page/filtered/invert, upload, download, enable, disable, refresh, recover sign-in, reset cooldowns, remove selected/filtered/problem/all, inspect models, quota and errors, sync catalogs, edit credential fields. |
| `/auth-files/oauth-excluded`, `/auth-files/oauth-model-alias` | Provider scope including custom providers, ledger/graph, search, add, edit, clear, remove, fork and force mappings, exclusions, validate, save, discard and return. Preserve provider and view links. |
| `/oauth` | Choose provider, start, open/copy URL or code, submit callback, poll, cancel, retry, bind SIWC and import Vertex credentials. |
| `/quota` | Search, sort, refresh all or one, inspect provider windows, weekly/session calendar, previous/next/today, verification, plans, balances, overage, reset credits and grants. |
| `/routing` | Select model, inspect eligible accounts, drag or move priorities, weights and tiers, strategy, affinity, retry, refresh, review, discard, apply and recover partial saves. Native harness allows unrestricted, selected or blocked providers. |
| `/config`, `/settings`, `/api-keys` | Visual fields below, Common shortcuts, field search, YAML edit/find/next/previous, mode switching, validation, reload, diff, discard, save and recovery. Preserve deep links by field ID. |
| `/logs` | Live/pause/resume, refresh, history, text/level/method/status/path filters, management and raw lines, wrap, fullscreen, copy, request lookup, preview/download errors and requests, export buffer, clear. |
| `/system` | Inspect and copy connection, deployment and versions, check updates, search and refresh models, sync catalog, edit sources, project/docs links, clear login. Seven taps on version open request logging. |
| `/plugins`, `/plugins?view=store`, `/plugin-store` | Installed and store search, list/cards, details, repository, updates, source/version selection, install, enable, disable, priority, schema fields, delete. Legacy store link redirects to Store. |
| `/plugin-pages/:pluginId/:menuIndex` | Backend-defined menus, logos and trusted resources. Unsupported plugin paths and unmatched routes return home. |

### Record editors

- Client keys support generation, strength, local label, add, copy, edit, rotate and delete. Each policy has a name, allowed providers, model patterns, pool caps for five hours, daily and weekly windows, consumption and reset times. Stage policy changes with pending key edits.
- Provider families come from [descriptors](../src/features/providers/descriptors.ts). Keep name, URL, proxy, prefix, key entries, headers, priority, weight, retry and error rules, models, aliases, exclusions, test model, WebSockets, cloaking and provider-specific options where supported.
- Credentials retain prefix, proxy, priority, weight, cooling, SIWC, WebSockets, API mode, inherited or custom retry, aliases, error rules, notes, headers and exclusions.
- Repeatable config values retain list editing, plugin source auth, ICE servers, OAuth error rules and payload model/protocol selectors, paths, parameters, values, replacements and matching modes.

## Visual settings

The 111 anchors include grouped editors. Common repeats host, port, keys, proxy, debug and file logging. YAML covers the whole document.

| Previous section | Setting | Config path |
| --- | --- | --- |
| advanced | Advertised public IP | `oauth.providers.codex.live-media-relay.public-ip` |
| advanced | Block private remote IP candidates | `oauth.providers.codex.live-media-relay.disable-private-remote-ips` |
| advanced | Buffer stream bootstrap | `upstream.codex.stream-bootstrap-buffering` |
| advanced | Claude OAuth Header Defaults · Arch | `upstream.claude.header-defaults.arch` |
| advanced | Claude OAuth Header Defaults · OS | `upstream.claude.header-defaults.os` |
| advanced | Claude OAuth Header Defaults · Package Version | `upstream.claude.header-defaults.package-version` |
| advanced | Claude OAuth Header Defaults · Runtime Version | `upstream.claude.header-defaults.runtime-version` |
| advanced | Claude OAuth Header Defaults · Stabilize Device Profile | `upstream.claude.header-defaults.stabilize-device-profile` |
| advanced | Claude OAuth Header Defaults · Timeout | `upstream.claude.header-defaults.timeout` |
| advanced | Claude OAuth Header Defaults · User-Agent | `upstream.claude.header-defaults.user-agent` |
| advanced | Codex OAuth Header Defaults · Beta Features | `oauth.providers.codex.header-defaults.beta-features` |
| advanced | Codex OAuth Header Defaults · User-Agent | `oauth.providers.codex.header-defaults.user-agent` |
| advanced | Devin System Prompt Sensitive Words | `oauth.providers.devin.sensitive-words` |
| advanced | Disable model ID cloaking | `upstream.claude.disable-cloaking-model-list` |
| advanced | Disable request cloaking | `upstream.claude.disable-claude-cloak-mode` |
| advanced | Disable request cloaking | `upstream.codex.disable-codex-cloaking` |
| advanced | Enable Antigravity Signature Cache | `oauth.providers.antigravity.signature-cache-enabled` |
| advanced | Enable Plugin System | `plugins.enabled` |
| advanced | Enable connection pooling | `oauth.providers.antigravity.connection-pool.enabled` |
| advanced | Enable media relay | `oauth.providers.codex.live-media-relay.enabled` |
| advanced | Fallback timezone | `upstream.claude.header-defaults.timezone` |
| advanced | Google(SIWG) · Client ID | `oauth.providers.google-ultra.client-id` |
| advanced | Google(SIWG) · Client secret | `oauth.providers.google-ultra.client-secret` |
| advanced | Google(SIWG) · Client version | `oauth.providers.google-ultra.client-version` |
| advanced | ICE servers | `oauth.providers.codex.live-media-relay.ice-servers` |
| advanced | Idle connection timeout | `oauth.providers.antigravity.connection-pool.idle-conn-timeout` |
| advanced | Inject x_search | `upstream.xai.inject-x-search` |
| advanced | Literal replacements | `oauth.providers.antigravity.sensitive-words-replace` |
| advanced | Literal replacements | `oauth.providers.devin.sensitive-words-replace` |
| advanced | Maximum UDP port | `oauth.providers.codex.live-media-relay.udp-port-max` |
| advanced | Maximum concurrent media sessions | `oauth.providers.codex.live-media-relay.max-sessions` |
| advanced | Maximum idle connections per host | `oauth.providers.antigravity.connection-pool.max-idle-conns-per-host` |
| advanced | Minimum UDP port | `oauth.providers.codex.live-media-relay.udp-port-min` |
| advanced | Model catalog sources · Codex catalog | `models.codex-catalog` |
| advanced | Model catalog sources · Devin catalog | `models.devin-catalog` |
| advanced | Model catalog sources · General catalog | `models.catalog` |
| advanced | Model-level cooldown | `upstream.claude.model-level-cooling` |
| advanced | Model-level cooldown | `upstream.codex.model-level-cooling` |
| advanced | OAuth request error rules | `oauth.request-scoped-errors` |
| advanced | Optimize multi-agent v2 | `client.codex.optimize-multi-agent-v2` |
| advanced | Orphan delegation compatibility | `upstream.codex.orphan-delegation-compatibility` |
| advanced | Plugin Store Auth Rules | `plugins.store-auth` |
| advanced | Regular expression replacements | `oauth.providers.antigravity.sensitive-patterns-replace` |
| advanced | Regular expression replacements | `oauth.providers.devin.sensitive-patterns-replace` |
| advanced | Response steering | `upstream.codex.response-steering` |
| advanced | Sensitive Word Obfuscation | `oauth.providers.antigravity.sensitive-words` |
| advanced | Stream bootstrap timeout | `upstream.codex.stream-bootstrap-timeout` |
| advanced | Strict Bypass Signature Validation | `oauth.providers.antigravity.signature-bypass-strict` |
| advanced | Third-party Plugin Sources | `plugins.store-sources` |
| advanced | Use Antigravity Credits | `oauth.providers.antigravity.antigravity-credits` |
| connectivity | Advertise authentication requirement | `server.discovery.auth-required` |
| connectivity | Allow Remote Access | `management.allow-remote` |
| connectivity | Certificate File Path | `server.tls.cert` |
| connectivity | Client API Keys (access.api-keys) | `access.api-keys` |
| connectivity | Deployment ID | `server.server-id` |
| connectivity | Disable Control Panel | `management.disable-control-panel` |
| connectivity | Disable Panel Auto Updates | `management.disable-auto-update-panel` |
| connectivity | Enable TLS | `server.tls.enable` |
| connectivity | Enable discovery | `server.discovery.enabled` |
| connectivity | Exclude interfaces | `server.discovery.interfaces.exclude` |
| connectivity | Global GitHub Token | `server.github-token` |
| connectivity | Host Address | `server.host` |
| connectivity | Include interfaces | `server.discovery.interfaces.include` |
| connectivity | Management Key | `management.secret-key` |
| connectivity | Max request body (bytes) | `server.max-request-body-bytes` |
| connectivity | OAuth Credential Directory (oauth.auth-dir) | `oauth.auth-dir` |
| connectivity | Panel Repository | `management.panel-github-repository` |
| connectivity | Port | `server.port` |
| connectivity | Private Key File Path | `server.tls.key` |
| connectivity | Protocol subtypes | `server.discovery.subtypes` |
| connectivity | Service name prefix | `server.discovery.service-name` |
| connectivity | Service type | `server.discovery.service-type` |
| connectivity | Trusted proxies | `server.trusted-proxies` |
| logging | Commercial Mode | `server.commercial-mode` |
| logging | Debug Mode | `observability.logs.debug` |
| logging | Enable In-memory Usage Statistics | `observability.usage.usage-statistics-enabled` |
| logging | Log File Size Limit (MB) | `observability.logs.logs-max-total-size-mb` |
| logging | Log to File | `observability.logs.logging-to-file` |
| logging | Redis Usage Queue Retention (seconds) | `observability.usage.redis-usage-queue-retention-seconds` |
| logging | Retained Error Log Files | `observability.logs.error-logs-max-files` |
| network | Auth Auto-refresh Workers | `oauth.auth-auto-refresh-workers` |
| network | Disable Cooling | `routing.cooldown.disable-cooling` |
| network | Disable Image Generation | `multimedia.disable-image-generation` |
| network | Force Model Prefix | `routing.force-model-prefix` |
| network | GPT Image 2 Base Model | `multimedia.gpt-image-2-base-model` |
| network | Max Retry Credentials | `routing.retry.max-retry-credentials` |
| network | Max Retry Interval (seconds) | `routing.retry.max-retry-interval` |
| network | Models that never rebind | `routing.session-affinity-rebind-on-models` |
| network | Pass Through Upstream Headers | `requests.passthrough-headers` |
| network | Persist cooldown status | `routing.cooldown.save-cooldown-status` |
| network | Proxy URL | `requests.proxy-url` |
| network | Request Retry Count | `routing.retry.request-retry` |
| network | Routing Strategy | `routing.strategy` |
| network | Session Affinity Routing | `routing.session-affinity` |
| network | Session Affinity TTL | `routing.session-affinity-ttl` |
| network | Session rebind on failure | `routing.session-affinity-rebind-on` |
| network | Subagent session affinity | `routing.session-affinity-subagents` |
| network | Transient error cooldown (seconds) | `routing.cooldown.transient-error-cooldown-seconds` |
| network | Upstream TLS handshake timeout (seconds) | `requests.tls-handshake-timeout-seconds` |
| network | Video result credential cache TTL | `multimedia.video-result-auth-cache-ttl` |
| network | WebSocket Authentication | `oauth.providers.aistudio.ws-auth` |
| payload | Default Raw Rules | `requests.payload.default-raw` |
| payload | Default Rules | `requests.payload.default` |
| payload | Filter Rules | `requests.payload.filter` |
| payload | Override Raw Rules | `requests.payload.override-raw` |
| payload | Override Rules | `requests.payload.override` |
| payload | Payload text replacements | `requests.payload.replace` |
| streaming | Bootstrap Retries | `requests.streaming.bootstrap-retries` |
| streaming | Keepalive Seconds | `requests.streaming.keepalive-seconds` |
| streaming | Keepalive before first token | `requests.streaming.send-keepalive-before-ft` |
| streaming | Non-stream Keepalive Interval (seconds) | `requests.nonstream-keepalive-interval` |

## HTTP checklist

Paths are relative to `/v8/management` except where marked. Keep bearer auth, response metadata, cancellation, connection guards and conditional writes.

| Work | Requests |
| --- | --- |
| Login, config, drafts | GET/PATCH `/config`, GET/PUT `/config.yaml`, GET/PUT/DELETE `/config/{path}` for values, empty maps and removals. A login 404 permits a diagnostic GET to absolute `/v0/management/config`. |
| Keys and policies | GET/PUT `/config/access/api-keys`, `/config/access/key-policies`, `/config/routing/native-harness`. GET `/key-quota`, `/observability/usage/api-keys`. |
| Providers, model rules | PUT `/config/api-keys/{family}`. GET/PUT `/config/oauth/excluded-models`, `/config/oauth/model-alias`. GET `/routing/model-definitions/{channel}`. |
| Credentials | GET/POST/DELETE `/credentials`, PATCH `/credentials/status`, `/credentials/fields`, POST `/credentials/refresh`, `/routing/cooldown/reset`, GET `/credentials/download?name=`, `/credentials/models?name=`. |
| Authentication | GET/POST `/oauth/auth-url`, GET `/oauth/status`, POST `/oauth/callback`, DELETE `/oauth/session`, POST `/oauth/siwc/bind`, `/oauth/import?provider=vertex`. |
| Logs | GET/DELETE `/observability/logs`, GET its `/errors`, `/errors/{name}` and `/requests/{id}` children. PUT `/config/observability/logs/request-log`. |
| System | GET `/server/latest-version`, POST `/models/refresh`, GET public `/v1/models` with a client key. |
| Provider requests | POST `/requests/api-call` for connectivity, model discovery, usage, subscriptions, credits, resets, verification and release queries. Keep provider URL and header selection in the existing adapters. |
| Plugins | GET `/plugins`, `/plugins/store`, POST `/plugins/store/{id}/install`, DELETE `/plugins/{id}`, POST `/plugins/{id}/quota`, GET/PUT `/config/plugins/configs/{id}`, PUT its `/enabled` child. Assets and embedded pages retain backend paths. |
