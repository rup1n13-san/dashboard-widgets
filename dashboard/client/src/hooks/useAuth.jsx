import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import authApi from '../api/authApi';

const AuthContext = createContext(null);

function useProvideAuth() {
	const [user, setUser] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isLoginLoading, setIsLoginLoading] = useState(false);
	const [loginError, setLoginError] = useState(null);
	const [isRegisterLoading, setIsRegisterLoading] = useState(false);
	const [registerError, setRegisterError] = useState(null);

	const loadProfile = useCallback(async () => {
		const token = localStorage.getItem('token');
		if (!token) {
			setIsLoading(false);
			return;
		}
		try {
			const { data } = await authApi.me();
			if (data?.user) {
				setUser(data.user);
			} else {
				console.warn('No user data received');
				localStorage.removeItem('token');
				setUser(null);
			}
		} catch (err) {
			console.error('Failed to load profile:', err?.response?.data || err.message);
			localStorage.removeItem('token');
			setUser(null);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		loadProfile();
	}, [loadProfile]);

	const login = async ({ email, password }) => {
		setIsLoginLoading(true);
		setLoginError(null);
		try {
			const { data } = await authApi.login({ email, password });
			if (data?.access_token) {
				localStorage.setItem('token', data.access_token);
				setUser(data.user || null);
				// Notify other contexts that auth changed (widgets, services)
				try {
					window.dispatchEvent(new Event('auth:changed'));
				} catch {
					// noop
				}
				toast.success('Signed in');
				return true; // Signal successful login
			}
			return data;
		} catch (err) {
			setLoginError(err);
			toast.error(err?.response?.data?.message || 'Login failed');
			throw err;
		} finally {
			setIsLoginLoading(false);
		}
	};

	const register = async ({ username, email, password, confirmPassword }) => {
		setIsRegisterLoading(true);
		setRegisterError(null);
		try {
			const { data } = await authApi.register({ username, email, password, confirmPassword });
			toast.success('Account created. Check your email for verification.');
			return data;
		} catch (err) {
			setRegisterError(err);
			toast.error(err?.response?.data?.message || 'Registration failed');
			throw err;
		} finally {
			setIsRegisterLoading(false);
		}
	};

	const logout = () => {
		localStorage.removeItem('token');
		setUser(null);
		try {
			window.dispatchEvent(new Event('auth:changed'));
		} catch {
			// noop
		}
		window.location.href = '/login';
	};

	return {
		user,
		isLoading,
		isAuthenticated: Boolean(user),
		login,
		logout,
		register,
		isLoginLoading,
		loginError,
		isRegisterLoading,
		registerError,
		loadProfile
	};
}

export function AuthProvider({ children }) {
	const auth = useProvideAuth();
	return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	return useContext(AuthContext);
}
