import { useState, type ReactElement } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubmit } from '../hooks/useSubmit';
import { AuthLayout } from '../components/AuthLayout';
import { ErrorMessage } from '../components/ErrorMessage';
import { PasswordField } from '../components/PasswordField';
import { TextField } from '../components/TextField';

export function LoginPage(): ReactElement {
  const { user, logIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { error, isSubmitting, handleSubmit } = useSubmit(() => logIn({ email, password }));

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Pick up where you left off.">
      <form className="form" onSubmit={handleSubmit}>
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <PasswordField
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        {error && <ErrorMessage message={error} />}
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p>
        No account? <Link to="/signup">Sign up</Link>
      </p>
    </AuthLayout>
  );
}
