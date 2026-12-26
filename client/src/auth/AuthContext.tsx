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
    let active = true;

    authApi
      .me()
      .then(({ user }) => {
        if (active) {
          setUser(user);
        }
      })
      .catch(() => tokenStorage.clear())
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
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
    (credentials: Credentials): Promise<void> => authApi.logIn(credentials).then(startSession),
    [startSession],
  );

  const signUp = useCallback(
    (details: SignUpDetails): Promise<void> => authApi.signUp(details).then(startSession),
    [startSession],
  );

  // The session ends locally even if the server cannot be reached
  const logOut = useCallback(
    (): Promise<void> =>
      authApi
        .logOut()
        .catch(() => undefined)
        .then(() => {
          tokenStorage.clear();
          setUser(null);
        }),
    [],
  );

  const value = useMemo<AuthState>(
    () => ({ user, isLoading, logIn, signUp, logOut }),
    [user, isLoading, logIn, signUp, logOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error('useAuth needs AuthProvider');
  }
  return auth;
}
