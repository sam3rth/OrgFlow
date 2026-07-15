import { createContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const readStoredSession = () => {
  try {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (!storedUser || !storedToken) return { user: null, token: null };
    return { user: JSON.parse(storedUser), token: storedToken };
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return { user: null, token: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hydrate = async () => {
      const { user: storedUser, token: storedToken } = readStoredSession();

      if (!storedUser || !storedToken) {
        setLoading(false);
        return;
      }

      setUser(storedUser);
      setToken(storedToken);

      try {
        const { data } = await api.get('/auth/me');

        if (!data?.isActive) {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setUser(null);
          setToken(null);
          return;
        }

        const freshUser = {
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
          department: data.department,
          avatarColor: data.avatarColor,
          isActive: data.isActive,
        };

        setUser(freshUser);
        localStorage.setItem('user', JSON.stringify(freshUser));
      } catch {
        // 401 interceptor already clears session when applicable
      } finally {
        setLoading(false);
      }
    };

    hydrate();
  }, []);

  const login = (userData, tokenData) => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(userData);
    setToken(tokenData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', tokenData);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
