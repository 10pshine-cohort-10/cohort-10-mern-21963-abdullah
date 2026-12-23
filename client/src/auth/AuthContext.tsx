import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  authApi,
  type Credentials,
  type Session,
  type SignUpDetails,
  type User,
} from '../api/authApi';
import { SESSION_EXPIRED_EVENT } from '../api/client';
import { tokenStorage } from '../api/tokenStorage';

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  logIn(credentials: Credentials): Promise<void>;
  signUp(details: SignUpDetails): Promise<void>;
  logOut(): Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: AuthProviderProps): ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);

  useEffect(() => {
    if (tokenStorage.get() === null) {
      return;
    }
    let isActive = true;

    async function restoreSession(): Promise<void> {
      try {
        const response = await authApi.me();
        if (isActive) {
          setUser(response.user);
        }
      } catch {
        tokenStorage.clear();
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    function endSession(): void {
      tokenStorage.clear();
      setUser(null);
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, endSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, endSession);
  }, []);

  const startSession = useCallback((session: Session): void => {
    tokenStorage.set(session.token);
    setUser(session.user);
  }, []);

  const logIn = useCallback(
    async (credentials: Credentials): Promise<void> => {
      try {
        startSession(await authApi.logIn(credentials));
      } catch (err) {
        tokenStorage.clear();
        throw err;
      }
    },
    [startSession],
  );

  const signUp = useCallback(
    async (details: SignUpDetails): Promise<void> => {
      try {
        startSession(await authApi.signUp(details));
      } catch (err) {
        tokenStorage.clear();
        throw err;
      }
    },
    [startSession],
  );

  const logOut = useCallback(async (): Promise<void> => {
    try {
      await authApi.logOut();
    } catch {
      // The session ends locally even if the server cannot be reached
    } finally {
      tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, isLoading, logIn, signUp, logOut }),
    [user, isLoading, logIn, signUp, logOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
