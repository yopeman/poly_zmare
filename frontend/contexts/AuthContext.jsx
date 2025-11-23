
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext({
  token: null,
  isAuthenticated: false,
  userRole: null,
  setToken: () => {},
  adminInfo: null,
  setAdminInfo: () => {},
  logout: () => {},
  loading: true,
  validateToken: async () => false,
});

const TOKEN_KEY = '@auth_token';
const USER_INFO_KEY = '@user_info';

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(null);
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  // Validate token on app load and when token changes
  const validateToken = useCallback(async (tokenToValidate = null) => {
    const currentToken = tokenToValidate || token;
    if (!currentToken) return false;

    try {
      // Decode the token to check expiration
      const decoded = jwtDecode(currentToken);
      const currentTime = Date.now() / 1000;
      
      if (decoded.exp < currentTime) {
        // Token has expired
        await logout();
        return false;
      }
      
      // Token is valid, update role and auth state
      setUserRole(decoded.role || 'user');
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      await logout();
      return false;
    }
  }, [token]);

  // Load auth data on mount
  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_INFO_KEY)
        ]);

        if (storedToken) {
          setTokenState(storedToken);
          await validateToken(storedToken);
        }
        
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setAdminInfo(userData);
        }
      } catch (_error) {
        console.error('Failed to load auth data:', _error);
      } finally {
        setLoading(false);
      }
    };

    loadAuthData();
  }, [validateToken]);

  // Set token with validation
  const setToken = async (newToken) => {
    if (!newToken) {
      await logout();
      return;
    }
    
    setTokenState(newToken);
    await AsyncStorage.setItem(TOKEN_KEY, newToken);
    await validateToken(newToken);
  };

  // Update user info
  const updateUserInfo = useCallback(async (userData) => {
    setAdminInfo(userData);
    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(userData));
  }, []);

  // Logout function
  const logout = async () => {
    setTokenState(null);
    setAdminInfo(null);
    setIsAuthenticated(false);
    setUserRole(null);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_INFO_KEY)
    ]);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        token, 
        isAuthenticated,
        userRole,
        setToken, 
        adminInfo, 
        setAdminInfo: updateUserInfo, 
        logout, 
        loading,
        validateToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};