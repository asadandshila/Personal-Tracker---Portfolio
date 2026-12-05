import { LayoutGrid, LogIn, LogOut, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import logoImg from '../assets/Logo.png';
import { LoginScreen } from '../features/auth/components/LoginScreen';
import { useAuth } from '../features/auth/hooks/useAuth';
import { ProfileScreen } from '../features/profile/components/ProfileScreen';
import { ProfileProvider, useProfile } from '../features/profile/hooks/useProfile';
import { TrackerScreen } from '../features/tracker/components/TrackerScreen';
import { LoadingView } from '../shared/components/LoadingView';
import { buildLocationPath, parseLocationPath } from '../shared/utils/navigationPath';
import './AppShell.scss';

function WorkspaceShell() {
  const { isBootstrapping, isAuthenticated, logout } = useAuth();
  const { profile } = useProfile();
  const [route, setRoute] = useState(() => parseLocationPath());

  useEffect(() => {
    function handlePopState() {
      setRoute(parseLocationPath());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateTo(nextPage, nextTab = route.tab) {
    const nextPath = buildLocationPath(nextPage, nextTab);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setRoute(parseLocationPath(nextPath));
  }

  if (isBootstrapping) {
    return <LoadingView message="Restoring session..." />;
  }

  if (!isAuthenticated && (route.page === 'login' || route.page === 'tracker')) {
    const targetTab = route.page === 'tracker' ? route.tab : 'habit';
    return (
      <LoginScreen
        onBack={() => navigateTo('profile')}
        onSuccess={() => navigateTo('tracker', targetTab)}
      />
    );
  }

  const activePage = route.page === 'tracker' && isAuthenticated ? 'tracker' : 'profile';
  const headerTitle =
    activePage === 'profile'
      ? profile?.name?.trim() || 'Personal Profile'
      : 'Personal Tracker';

  function handleLogout() {
    if (window.confirm('Sign out and return to public profile?')) {
      logout();
      navigateTo('profile');
    }
  }

  return (
    <div className="app-shell">
      <div>
        <header>
          <div>
            <img src={logoImg} alt="Logo" />
            <h1>{headerTitle}</h1>
          </div>
          {isAuthenticated ? (
            <button type="button" data-action="logout" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Lock</span>
            </button>
          ) : (
            <button
              type="button"
              data-action="track-now"
              onClick={() => navigateTo('login')}
            >
              <LogIn size={16} />
              <span>Track Now</span>
            </button>
          )}
        </header>

        <main>
          {activePage === 'tracker' ? (
            <TrackerScreen
              activeTab={route.tab}
              onSelectTab={(nextTab) => navigateTo('tracker', nextTab)}
            />
          ) : (
            <ProfileScreen />
          )}
        </main>

        {isAuthenticated ? (
          <nav aria-label="Primary navigation">
            <button
              type="button"
              data-active={activePage === 'profile'}
              onClick={() => navigateTo('profile')}
            >
              <User size={20} />
              <span>Profile</span>
            </button>

            <button
              type="button"
              data-active={activePage === 'tracker'}
              onClick={() => navigateTo('tracker', route.tab)}
            >
              <LayoutGrid size={20} />
              <span>Tracker</span>
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export function AppShell() {
  return (
    <ProfileProvider>
      <WorkspaceShell />
    </ProfileProvider>
  );
}
