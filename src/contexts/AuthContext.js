import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Vérifier si un token existe au chargement et valider avant d'afficher les routes
    const initialize = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      if (token && savedUser) {
        // ne pas marquer authentifié tant que la vérification n'est pas réussie
        try {
          const response = await authAPI.getCurrentUser();
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
          // aussi mettre à jour l'utilisateur avec les données réelles du serveur
          setUser(response.data.user);
        } catch (err) {
          console.error('Token invalide durant initialisation', err);
          // Supprimer le token et user invalides du localStorage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    initialize();
  }, []);

  const verifyToken = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Token invalide:', error);
      // on deconnecte l'utilisateur et forçons une redirection vers /login
      logout();
      // si nous sommes en train d'afficher une page privée,
      // on redirige manuellement car AuthProvider est au-dessus du Router
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      // relâcher l'erreur pour que le caller puisse en tenir compte
      throw error;
    }
  };

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password });
      const { user, access_token } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(access_token);
      
      setUser(user);
      setIsAuthenticated(true);
      
      return { success: true, user };
    } catch (error) {
      // show backend message when available, otherwise fall back to network error
      const message =
        error.response?.data?.error ||
        error.message ||
        'Erreur de connexion';
      return { success: false, error: message };
    }
  };

  const register = async (fullName, username, password) => {
    try {
      const response = await authAPI.register({
        full_name: fullName,
        username,
        password,
      });
      const { user, access_token } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(access_token);
      
      setUser(user);
      setIsAuthenticated(true);
      
      return { success: true, user };
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.message ||
        'Erreur d\'inscription';
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
