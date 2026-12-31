const TOKEN_KEY = 'notes.token';

// Storage throws in private browsing or when site data is blocked. The session then
// lasts only until the page reloads.
function withStorage<T>(action: (storage: Storage) => T): T | null {
  try {
    return action(window.localStorage);
  } catch {
    return null;
  }
}

export const tokenStorage = {
  get: () => withStorage((s) => s.getItem(TOKEN_KEY)),
  set: (token: string) => withStorage((s) => s.setItem(TOKEN_KEY, token)),
  clear: () => withStorage((s) => s.removeItem(TOKEN_KEY)),
};
