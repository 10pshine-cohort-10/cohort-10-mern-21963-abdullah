import { FileText, LogOut, NotebookPen, User } from 'lucide-react';
import type { ReactElement } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Layout(): ReactElement {
  const { user, logOut } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <NotebookPen aria-hidden="true" />
          Notedown.
        </div>
        <NavLink to="/" end>
          <FileText size={18} aria-hidden="true" />
          All notes
        </NavLink>
        <NavLink to="/profile">
          <User size={18} aria-hidden="true" />
          Profile
        </NavLink>
        <div className="sidebar-footer">
          <span>{user?.displayName}</span>
          <button type="button" aria-label="Sign out" onClick={() => void logOut()}>
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </aside>
      <Outlet />
    </div>
  );
}
