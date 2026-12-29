import { useState, useEffect } from 'react';

import AuthContext from './AuthContext';

import {
  registerUser,
  loginUser,
  getCurrentUser
} from '../services/authApi';

const TOKEN_KEY = 'recipehub_token';

function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    return {
      token,
      user: null,
      loading: Boolean(token)
    };
  });

  // Verifică sesiunea atunci când aplicația este deschisă.
  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      return;
    }

    const controller = new AbortController();

    getCurrentUser(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }

        setSession({
          token,
          user: data.user,
          loading: false
        });
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return;
        }

        sessionStorage.removeItem(TOKEN_KEY);

        setSession({
          token: null,
          user: null,
          loading: false
        });
      });

    return () => controller.abort();
  }, []);

  function saveSession(data) {
    sessionStorage.setItem(TOKEN_KEY, data.token);

    setSession({
      token: data.token,
      user: data.user,
      loading: false
    });

    return data.user;
  }

  // Creează un cont și autentifică utilizatorul.
  async function register(data) {
    const result = await registerUser(data);

    return saveSession(result);
  }

  // Autentifică utilizatorul.
  async function login(data) {
    const result = await loginUser(data);

    return saveSession(result);
  }

  // Elimină datele sesiunii din browser.
  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);

    setSession({
      token: null,
      user: null,
      loading: false
    });
  }

  const value = {
    user: session.user,
    token: session.token,
    loading: session.loading,
    isAuthenticated: Boolean(session.user && session.token),
    register,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;