import { LayoutGrid, LogOut, User } from 'lucide-react';
import { useState } from 'react';
import logoImg from '../assets/Logo.png';
import { LoginScreen } from '../features/auth/components/LoginScreen';
import { useAuth } from '../features/auth/hooks/useAuth';
import { ProfileScreen } from '../features/profile/components/ProfileScreen';
import { TrackerScreen } from '../features/tracker/components/TrackerScreen';
import { LoadingView } from '../shared/components/LoadingView';
import './AppShell.scss';

export function AppShell() {
  const { isBootstrapping, isAuthenticated, logout } = useAuth();
  const [activePage, setActivePage] = useState('tracker');

  if (isBootstrapping) {
    return <LoadingView message="Restoring session..." />;
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  function handleLogout() {
    if (window.confirm('Sign out and return to password screen?')) {
      logout();
    }
  }

  return (
    <div className="app-shell">
      <div>
        <header>
          <div>
            <img src={logoImg} alt="Logo" />
            <h1>{activePage === 'profile' ? 'Personal Profile' : 'Personal Tracker'}</h1>
          </div>
          <button type="button" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Lock</span>
          </button>
        </header>

        <main>{activePage === 'profile' ? <ProfileScreen /> : <TrackerScreen />}</main>

        <nav aria-label="Primary navigation">
          <button
            type="button"
            data-active={activePage === 'profile'}
            onClick={() => setActivePage('profile')}
          >
            <User size={20} />
            <span>Profile</span>
          </button>

          <button
            type="button"
            data-active={activePage === 'tracker'}
            onClick={() => setActivePage('tracker')}
          >
            <LayoutGrid size={20} />
            <span>Tracker</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
