import type { ReactElement } from 'react';
import { Link, Outlet } from 'react-router-dom';

export function Layout(): ReactElement {
  return (
    <>
      <nav className="header">
        <Link to="/">Notes</Link>
        <Link to="/profile">Profile</Link>
      </nav>
      <Outlet />
    </>
  );
}
