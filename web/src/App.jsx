import { AuthProvider } from './features/auth/hooks/useAuth';
import { AppShell } from './shell/AppShell';

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
