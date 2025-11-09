import { createContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api';

// Création du contexte
const AuthContext = createContext();

// Fournisseur du contexte d'authentification
export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	// Vérifier l'auth au chargement
	useEffect(() => {
		const checkAuth = async () => {
			const token = localStorage.getItem('token');
			if (!token) {
				setLoading(false);
				return;
			}

			try {
				const { data } = await authApi.getProfile();
				if (data?.user) {
					setUser(data.user);
				}
			} catch (error) {
				console.error('Auth check failed:', error);
				localStorage.removeItem('token');
				setUser(null);
			} finally {
				setLoading(false);
			}
		};

		checkAuth();
	}, []);

	// Fonctions d'authentification
	const login = async (email, password) => {
		try {
			const { data } = await authApi.login({ email, password });
			if (data?.access_token) {
				localStorage.setItem('token', data.access_token);
				// Charger le profil immédiatement après la connexion
				const profileResponse = await authApi.getProfile();
				setUser(profileResponse.data.user);
				toast.success('Connexion réussie!');
				navigate('/', { replace: true });
				return true;
			}
			return false;
		} catch (error) {
			console.error('Login failed:', error);
			toast.error(error?.response?.data?.message || 'Email ou mot de passe incorrect');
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
		localStorage.removeItem('token');
		setUser(null);
		navigate('/login');
	};

	// Démarrer l'auth OAuth
	const startOAuth = (provider) => {
		if (provider === 'google') {
			window.location.href = authApi.googleAuth().then((res) => res.data.url);
		} else if (provider === 'github') {
			window.location.href = authApi.githubAuth().then((res) => res.data.url);
		}
	};

	const value = {
		user,
		loading,
		login,
		register,
		logout,
		startOAuth
	};

	return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}
