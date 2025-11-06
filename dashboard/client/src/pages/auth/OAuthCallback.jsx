import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function OAuthCallback() {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const auth = useAuth();

	useEffect(() => {
		const token = searchParams.get('token');
		if (token) {
			// Store the token
			localStorage.setItem('token', token);

			// Get user info from token
			const tokenData = JSON.parse(atob(token.split('.')[1]));
			console.log('Token Data:', tokenData);

			// Load the user profile using the stored token
			auth
				.loadProfile()
				.then(() => {
					toast.success('Connexion réussie!');
					navigate('/');
				})
				.catch((error) => {
					console.error('Failed to load profile:', error);
					toast.error('Échec du chargement du profil');
					navigate('/login');
				});
		} else {
			toast.error('Échec de la connexion');
			navigate('/login');
		}
	}, [searchParams, navigate, auth]);

	return (
		<div className='flex items-center justify-center min-h-screen'>
			<div className='text-center'>
				<h2 className='text-2xl font-semibold mb-4'>Authentification en cours...</h2>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto'></div>
			</div>
		</div>
	);
}
