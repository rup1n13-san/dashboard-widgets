import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OAuthCallback() {
	const location = useLocation();
	const navigate = useNavigate();
	const { setUser } = useAuth();

	useEffect(() => {
		const handleOAuthCallback = async () => {
			// Get token from URL params
			const params = new URLSearchParams(location.search);
			const token = params.get('token');
			const error = params.get('error');

			if (error) {
				toast.error(error);
				navigate('/login');
				return;
			}

			if (!token) {
				toast.error('Authentication failed');
				navigate('/login');
				return;
			}

			try {
				// Store token
				localStorage.setItem('auth_token', token);

				// Fetch user profile
				const response = await fetch('${import.meta.env.VITE_AUTH_API_URL}/users/profile', {
					headers: {
						Authorization: `Bearer ${token}`
					}
				});

				if (!response.ok) throw new Error('Failed to fetch user profile');

				const user = await response.json();
				setUser(user);

				toast.success('Successfully logged in!');
				navigate('/dashboard');
			} catch (error) {
				console.error('OAuth callback error:', error);
				localStorage.removeItem('auth_token');
				toast.error('Failed to complete authentication');
				navigate('/login');
			}
		};

		handleOAuthCallback();
	}, [location, navigate, setUser]);

	return (
		<div className='min-h-screen flex items-center justify-center'>
			<div className='text-center'>
				<h2 className='text-xl font-semibold mb-4'>Completing authentication...</h2>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto'></div>
			</div>
		</div>
	);
}
