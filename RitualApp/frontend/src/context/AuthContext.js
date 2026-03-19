import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import { setToken, setUser, getToken, getUser, clearAll } from '../utils/storage';

const AuthContext = createContext();

const initialState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...state,
        user: action.user,
        token: action.token,
        isLoading: false,
        isAuthenticated: !!action.token,
      };
    case 'LOGIN':
      return {
        ...state,
        user: action.user,
        token: action.token,
        isLoading: false,
        isAuthenticated: true,
      };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    case 'UPDATE_USER':
      return { ...state, user: action.user };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const restoreAuth = async () => {
      try {
        const token = await getToken();
        const user = await getUser();
        if (token && user) {
          dispatch({ type: 'RESTORE_TOKEN', token, user });
        } else {
          dispatch({ type: 'RESTORE_TOKEN', token: null, user: null });
        }
      } catch {
        dispatch({ type: 'RESTORE_TOKEN', token: null, user: null });
      }
    };
    restoreAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { user, token } = response.data;
    await setToken(token);
    await setUser(user);
    dispatch({ type: 'LOGIN', user, token });
    return user;
  };

  const register = async (data) => {
    const response = await authAPI.register(data);
    const { user, token } = response.data;
    await setToken(token);
    await setUser(user);
    dispatch({ type: 'LOGIN', user, token });
    return user;
  };

  const loginWithGoogle = async (idToken) => {
    const response = await authAPI.googleLogin(idToken);
    const { user, token } = response.data;
    await setToken(token);
    await setUser(user);
    dispatch({ type: 'LOGIN', user, token });
    return user;
  };

  const logout = async () => {
    await clearAll();
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = async (data) => {
    const response = await authAPI.updateProfile(data);
    const user = response?.user || response?.data || response;
    await setUser(user);
    dispatch({ type: 'UPDATE_USER', user });
    return user;
  };

  return (
    <AuthContext.Provider value={{ ...state, login, loginWithGoogle, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
