import { useState, type ReactElement } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubmit } from '../hooks/useSubmit';
import { ErrorMessage } from '../components/ErrorMessage';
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
    <main className="page">
      <h1>Log in</h1>
      <form className="form" onSubmit={handleSubmit}>
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          required
        />
        {error && <ErrorMessage message={error} />}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p>
        No account? <Link to="/signup">Sign up</Link>
      </p>
    </main>
  );
}
