import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = { id: string; name: string; email?: string; phone?: string } | null;

type AuthState = {
  isAuthenticated: boolean;
  user: User;
  token?: string | null;
  loading: boolean;
  error?: string | null;
};

type Action =
  | { type: 'RESTORE'; token?: string | null; user?: User }
  | { type: 'LOGIN'; token: string; user: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error?: string | null };

const initialState: AuthState = { isAuthenticated: true, user: null, token: null, loading: true, error: null };

function reducer(state: AuthState, action: Action): AuthState {
  switch (action.type) {
    case 'RESTORE':
      return { ...state, token: action.token ?? null, user: action.user ?? null, isAuthenticated: !!action.token, loading: false };
    case 'LOGIN':
      return { ...state, token: action.token, user: action.user, isAuthenticated: true, loading: false, error: null };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    default:
      return state;
  }
}

const AuthContext = createContext<any>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('@auth_token');
        const userJson = await AsyncStorage.getItem('@auth_user');
        const user = userJson ? JSON.parse(userJson) : null;
        dispatch({ type: 'RESTORE', token, user });
      } catch {
        dispatch({ type: 'RESTORE' });
      }
    })();
  }, []);

  const loginWithToken = async (token: string, user: User) => {
    await AsyncStorage.setItem('@auth_token', token);
    await AsyncStorage.setItem('@auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', token, user });
  };

  const logout = async () => {
    await AsyncStorage.removeItem('@auth_token');
    await AsyncStorage.removeItem('@auth_user');
    dispatch({ type: 'LOGOUT' });
  };

  return <AuthContext.Provider value={{ state, dispatch, loginWithToken, logout }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
