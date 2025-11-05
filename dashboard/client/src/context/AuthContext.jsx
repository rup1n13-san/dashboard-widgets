import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api';
import toast from 'react-hot-toast';

// Création du contexte
const AuthContext = createContext();

// Hook personnalisé pour utiliser le contexte d'auth
export function useAuth() {
  return useContext(AuthContext);
}

// Fournisseur du contexte d'authentification
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Vérifier l'auth au chargement
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const { data } = await authApi.getProfile();
          setUser(data);
        } catch (error) {
          localStorage.removeItem('auth_token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Fonctions d'authentification
  const login = async (email, password) => {
    try {
      const { data } = await authApi.login(email, password);
      localStorage.setItem('auth_token', data.token);
      setUser(data.user);
      toast.success('Connexion réussie!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Email ou mot de passe incorrect');
      throw error;
    }
  };

  const register = async (email, username, password) => {
    try {
      await authApi.register(email, username, password);
      toast.success('Inscription réussie! Veuillez vous connecter.');
      navigate('/login');
    } catch (error) {
      toast.error("L'inscription a échoué");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    navigate('/login');
  };

  // Démarrer l'auth OAuth
  const startOAuth = (provider) => {
    if (provider === 'google') {
      window.location.href = authApi.googleAuth().then(res => res.data.url);
    } else if (provider === 'github') {
      window.location.href = authApi.githubAuth().then(res => res.data.url);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    startOAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}