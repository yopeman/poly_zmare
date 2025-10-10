
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AdminInfoType = {
  _id: string;
  username: string;
  email: string;
} | null;

type AuthContextType = {
  token: string | null;
  setToken: (token: string | null) => void;
  adminInfo: AdminInfoType;
  setAdminInfo: (info: AdminInfoType) => void;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  token: null,
  setToken: () => {},
  adminInfo: null,
  setAdminInfo: () => {},
  logout: () => {},
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [adminInfo, setAdminInfo] = useState<AdminInfoType>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedAdmin = await AsyncStorage.getItem('adminInfo');
        if (storedToken) setToken(storedToken);
        if (storedAdmin) setAdminInfo(JSON.parse(storedAdmin));
      } catch (error) {
        console.error('Failed to load auth data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAuthData();
  }, []);

  useEffect(() => {
    if (token) AsyncStorage.setItem('token', token);
    else AsyncStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (adminInfo) AsyncStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    else AsyncStorage.removeItem('adminInfo');
  }, [adminInfo]);

  const logout = async () => {
    setToken(null);
    setAdminInfo(null);
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('adminInfo');
  };

  return (
    <AuthContext.Provider value={{ token, setToken, adminInfo, setAdminInfo, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
