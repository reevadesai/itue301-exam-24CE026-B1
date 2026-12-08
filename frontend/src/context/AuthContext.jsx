import { createContext, useState } from 'react';

export const AuthContext = createContext(null);

const STORAGE_KEY = 'medislot_auth';

// Read initial authentication state from localStorage if available
function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { user: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth);

  // Store user details, JWT token, and role when login succeeds
  function login(userData, authToken) {
    const nextAuth = {
      user: userData,
      token: authToken,
      role: userData?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  }

  // Clear authentication state and stored session on logout or 401
  function logout() {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
