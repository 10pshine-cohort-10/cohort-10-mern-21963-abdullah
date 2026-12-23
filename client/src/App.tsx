import type { ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';

export function App(): ReactElement {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <main className="page">
            <h1>Notes</h1>
          </main>
        }
      />
    </Routes>
  );
}
