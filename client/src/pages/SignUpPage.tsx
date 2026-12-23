import { useState, type ReactElement } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubmit } from '../hooks/useSubmit';
import { ErrorMessage } from '../components/ErrorMessage';
import { TextField } from '../components/TextField';

export function SignUpPage(): ReactElement {
  const { user, signUp } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { error, isSubmitting, handleSubmit } = useSubmit(() =>
    signUp({ displayName, email, password }),
  );

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page">
      <h1>Create an account</h1>
      <form className="form" onSubmit={handleSubmit}>
        <TextField
          label="Name"
          value={displayName}
          onChange={setDisplayName}
          maxLength={100}
          required
        />
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && <ErrorMessage message={error} />}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
