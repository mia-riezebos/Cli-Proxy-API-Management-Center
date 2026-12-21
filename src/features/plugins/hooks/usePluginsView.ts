import { useCallback } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { parsePluginsView, type PluginsView } from '../pluginsView';

/** Sidebar and store links share the current view without remounting plugin forms. */
export function usePluginsView() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = parsePluginsView(searchParams.get('view'));

  const setView = useCallback(
    (next: PluginsView) => {
      const params = new URLSearchParams();
      if (next === 'store') params.set('view', 'store');
      setSearchParams(params, { replace: true, state: location.state });
    },
    [location.state, setSearchParams]
  );

  return [view, setView] as const;
}
