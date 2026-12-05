import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import logoImg from '../../../assets/Logo.png';
import { FormField } from '../../../shared/components/FormField';
import { useAuth } from '../hooks/useAuth';
import './LoginScreen.scss';

export function LoginScreen() {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login(password);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-screen">
      <div>
        <header>
          <figure>
            <img src={logoImg} alt="Personal Tracker Logo" />
          </figure>
          <h1>Personal Tracker</h1>
          <p>Sign in using your private ENV password to access your profile and trackers.</p>
        </header>

        <form onSubmit={handleSubmit}>
          <FormField
            label="Access Password"
            value={password}
            onChange={setPassword}
            placeholder="Enter APP_PASSWORD"
            type={showPassword ? 'text' : 'password'}
            rightElement={
              <button
                type="button"
                data-eye
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          {error ? (
            <aside role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </aside>
          ) : null}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Unlock Workspace'}
          </button>
        </form>
      </div>
    </main>
  );
}
