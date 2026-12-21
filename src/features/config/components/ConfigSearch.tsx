import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Input } from '@/components/ui/Input';
import { IconSearch } from '@/components/ui/icons';
import { useNavigate } from 'react-router-dom';
import { consoleIndex, searchConsole, type SearchResult } from '@/components/layout/consoleSearch';
import type { PluginResourceEntry } from '@/features/plugins/pluginResources';
import type { PluginListEntry } from '@/types';
import styles from './ConfigSearch.module.scss';

interface ConfigSearchProps {
  isMac: boolean;
  supportsPlugin: boolean;
  plugins?: PluginListEntry[];
  resources?: PluginResourceEntry[];
  onSelect: (menu?: SearchResult['menu']) => void;
}

/** Find a page or setting from any signed-in screen. */
export function ConfigSearch({
  isMac,
  supportsPlugin,
  plugins,
  resources,
  onSelect,
}: ConfigSearchProps) {
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width: 768px)');
  const previous = useRef<HTMLElement | null>(null);
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(0);
  const searchListboxId = useId();
  const searchResultsRef = useRef<HTMLDivElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const catalog = useMemo(
    () => [
      ...consoleIndex(t, supportsPlugin, plugins),
      ...(resources ?? []).map(({ label, route, pluginTitle }) => ({
        label,
        path: route,
        context: pluginTitle,
      })),
    ],
    [t, supportsPlugin, plugins, resources]
  );
  const searchResults = useMemo(() => searchConsole(catalog, searchQuery), [catalog, searchQuery]);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== 'k' ||
        document.querySelector('[role="dialog"]')
      )
        return;
      event.preventDefault();
      const input = searchBoxRef.current?.querySelector('input');
      if (document.activeElement instanceof HTMLElement && document.activeElement !== input)
        previous.current = document.activeElement;
      input?.focus();
      input?.select();
      setSearchOpen(true);
    };
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);
  // The results popup is visible only when the box is open AND there's a (trimmed) query.
  const isResultsOpen = searchOpen && Boolean(searchQuery.trim());
  // Clamp the highlighted index to the current result set so a stale index (e.g. after the
  // query narrows the list) never points past the end or at an option that no longer exists.
  const effectiveActiveIndex =
    searchResults.length > 0
      ? Math.min(Math.max(activeResultIndex, 0), searchResults.length - 1)
      : -1;

  const handleResultJump = (entry: SearchResult) => {
    setSearchOpen(false);
    setSearchQuery('');
    searchBoxRef.current?.querySelector('input')?.blur();
    previous.current = null;
    onSelect(entry.menu);
    if (entry.path) void navigate(entry.path);
  };

  // Keep the highlighted option scrolled into view during keyboard navigation.
  useEffect(() => {
    if (!isResultsOpen || effectiveActiveIndex < 0) return;
    const node = searchResultsRef.current?.querySelector<HTMLElement>(
      `[data-result-index="${effectiveActiveIndex}"]`
    );
    node?.scrollIntoView({ block: 'nearest' });
  }, [effectiveActiveIndex, isResultsOpen]);

  return (
    <div className={styles.searchBox} ref={searchBoxRef}>
      <Input
        className={styles.searchControl}
        placeholder={t(mobile && !searchOpen ? 'console.find' : 'console.search')}
        aria-label={t('console.search')}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isResultsOpen}
        aria-controls={isResultsOpen ? searchListboxId : undefined}
        aria-activedescendant={
          isResultsOpen && effectiveActiveIndex >= 0
            ? `${searchListboxId}-opt-${effectiveActiveIndex}`
            : undefined
        }
        value={searchQuery}
        aria-keyshortcuts="Control+k Meta+k"
        onBlur={() => {
          setSearchOpen(false);
          setSearchQuery('');
        }}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setSearchOpen(true);
          setActiveResultIndex(0);
        }}
        onFocus={() => setSearchOpen(true)}
        onClick={() => setSearchOpen(true)}
        onKeyDown={(e) => {
          // Ignore keys fired while an IME is composing (e.g. picking a Chinese
          // candidate) — otherwise candidate selection triggers navigation/jump.
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            setSearchOpen(false);
            setSearchQuery('');
            e.currentTarget.blur();
            previous.current?.focus();
            previous.current = null;
            return;
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!isResultsOpen) {
              setSearchOpen(true);
              return;
            }
            if (searchResults.length === 0) return;
            setActiveResultIndex((effectiveActiveIndex + 1) % searchResults.length);
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!isResultsOpen) {
              setSearchOpen(true);
              return;
            }
            if (searchResults.length === 0) return;
            setActiveResultIndex(
              effectiveActiveIndex <= 0 ? searchResults.length - 1 : effectiveActiveIndex - 1
            );
            return;
          }
          if (e.key === 'Enter' && isResultsOpen && searchResults.length > 0) {
            e.preventDefault();
            handleResultJump(searchResults[effectiveActiveIndex] ?? searchResults[0]);
          }
        }}
        rightElement={
          <span className={styles.searchIcon} aria-hidden="true">
            <IconSearch size={16} />
            <kbd>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </span>
        }
      />
      {isResultsOpen ? (
        <div
          className={styles.searchResults}
          role="listbox"
          id={searchListboxId}
          aria-label={t('console.search')}
          ref={searchResultsRef}
        >
          {searchResults.length > 0 ? (
            searchResults.map((entry, index) => (
              <button
                key={index}
                onMouseDown={(event) => event.preventDefault()}
                type="button"
                role="option"
                id={`${searchListboxId}-opt-${index}`}
                data-result-index={index}
                tabIndex={-1}
                aria-selected={index === effectiveActiveIndex}
                className={styles.searchResultItem}
                onMouseEnter={() => setActiveResultIndex(index)}
                onClick={() => handleResultJump(entry)}
              >
                <span className={styles.searchResultLabel}>{entry.label}</span>
                <span className={styles.searchResultSection}>{entry.context}</span>
              </button>
            ))
          ) : (
            <div className={styles.searchEmpty}>
              {t('config_management.visual.search.no_results')}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
