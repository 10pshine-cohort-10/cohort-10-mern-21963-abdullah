import { useState, type ReactElement } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubmit } from '../hooks/useSubmit';
import { AuthLayout } from '../components/AuthLayout';
import { ErrorMessage } from '../components/ErrorMessage';
import { PasswordField } from '../components/PasswordField';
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
    <AuthLayout title="Create an account" subtitle="A quiet place for your notes.">
      <form className="form" onSubmit={handleSubmit}>
        <TextField
          label="Name"
          value={displayName}
          onChange={setDisplayName}
          maxLength={100}
          required
        />
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <PasswordField
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={8}
        />
        {error && <ErrorMessage message={error} />}
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
