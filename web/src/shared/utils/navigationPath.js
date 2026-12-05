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

  if (segments[0] === 'login') {
    return { page: 'login', tab: 'habit' };
  }

  if (segments[0] === 'tracker') {
    const tab = TRACKER_TABS.has(segments[1]) ? segments[1] : 'habit';
    return { page: 'tracker', tab };
  }

  return { page: 'profile', tab: 'habit' };
}

export function buildLocationPath(page, tab = 'habit') {
  if (page === 'login') {
    return '/login';
  }
  if (page === 'tracker') {
    const safeTab = TRACKER_TABS.has(tab) ? tab : 'habit';
    return `/tracker/${safeTab}`;
  }
  return '/';
}
