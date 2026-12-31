import { NotebookPen } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import readingArt from '../assets/reading.svg';

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

export function AuthLayout({ title, children }: AuthLayoutProps): ReactElement {
  return (
    <main className="auth">
      <div className="auth-panel">
        <div className="brand">
          <NotebookPen aria-hidden="true" />
          Notedown.
        </div>
        <h1>{title}</h1>
        {children}
      </div>
      <div className="auth-art">
        <img src={readingArt} alt="" />
      </div>
    </main>
  );
}
