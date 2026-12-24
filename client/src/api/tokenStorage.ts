const TOKEN_KEY = 'notes.token';

// Storage can throw in private browsing or when site data is blocked
export const tokenStorage = {
  get(): string | null {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  set(token: string): void {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Without storage the session lasts until the page reloads
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Without storage the session lasts until the page reloads
    }
  },
};
