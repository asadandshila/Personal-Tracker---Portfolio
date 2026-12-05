const TRACKER_TABS = new Set(['habit', 'finance', 'tasks']);

/**
 * Maps browser URL pathname to the active workspace page and tracker tab
 * so direct deep links and Vercel page refreshes preserve the user's view.
 */
export function parseLocationPath(pathname = window.location.pathname) {
  const segments = pathname
    .split('/')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

  if (segments[0] === 'profile') {
    return { page: 'profile', tab: 'habit' };
  }

  if (segments[0] === 'tracker' && TRACKER_TABS.has(segments[1])) {
    return { page: 'tracker', tab: segments[1] };
  }

  return { page: 'tracker', tab: 'habit' };
}

export function buildLocationPath(page, tab = 'habit') {
  if (page === 'profile') {
    return '/profile';
  }
  const safeTab = TRACKER_TABS.has(tab) ? tab : 'habit';
  return `/tracker/${safeTab}`;
}
