import type { ReactElement } from 'react';
import { useAuth } from '../auth/AuthContext';

export function ProfilePage(): ReactElement {
  const { user, logOut } = useAuth();

  return (
    <main className="page">
      <h1>Profile</h1>
      <div className="card">
        <dl>
          <dt>Name</dt>
          <dd>{user?.displayName}</dd>
          <dt>Email</dt>
          <dd>{user?.email}</dd>
        </dl>
        <button type="button" onClick={() => void logOut()}>
          Log out
        </button>
      </div>
    </main>
  );
}
