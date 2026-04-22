import { createContext } from 'react';

type AuthContextValue = {
  token: string | null;
  setToken: (t: string | null) => void;
};

export const AuthContext = createContext<AuthContextValue>({
  token: null,
  setToken: () => {},
});
