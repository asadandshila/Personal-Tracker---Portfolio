import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import logoImg from '../../../assets/Logo.png';
import { FormField } from '../../../shared/components/FormField';
import { useAuth } from '../hooks/useAuth';
import './LoginScreen.scss';

export function LoginScreen({ onBack, onSuccess }) {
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
      if (onSuccess) {
        onSuccess();
      }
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
        </header>

        <form onSubmit={handleSubmit}>
          <FormField
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Enter password"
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
            {submitting ? 'Verifying...' : 'Track Now'}
          </button>

          {onBack ? (
            <button type="button" data-back onClick={onBack}>
              <ArrowLeft size={15} />
              <span>Back to Profile</span>
            </button>
          ) : null}
        </form>
      </div>
    </main>
  );
}
