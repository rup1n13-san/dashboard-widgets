import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const { login, startOAuth } = useAuth();
	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			await login(email, password);
		} catch (error) {
			console.error('Login failed:', error);
		}
	};

	return (
		<div className='min-h-screen flex items-center justify-center bg-gray-50'>
			<div className='max-w-md w-full space-y-8 p-6 bg-white rounded-lg shadow-md'>
				<h2 className='text-2xl font-bold text-center'>Connexion</h2>

				<form onSubmit={handleSubmit} className='mt-8 space-y-6'>
					<div>
						<label htmlFor='email' className='block text-sm font-medium text-gray-700'>
							Email
						</label>
						<input
							id='email'
							type='email'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className='mt-1 block w-full rounded-md border-gray-300 shadow-sm'
							required
						/>
					</div>

					<div>
						<label htmlFor='password' className='block text-sm font-medium text-gray-700'>
							Mot de passe
						</label>
						<input
							id='password'
							type='password'
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className='mt-1 block w-full rounded-md border-gray-300 shadow-sm'
							required
						/>
					</div>

					<button
						type='submit'
						className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700'
					>
						Se connecter
					</button>
				</form>

				<div className='mt-6'>
					<div className='relative'>
						<div className='absolute inset-0 flex items-center'>
							<div className='w-full border-t border-gray-300' />
						</div>
						<div className='relative flex justify-center text-sm'>
							<span className='px-2 bg-white text-gray-500'>Ou continuer avec</span>
						</div>
					</div>

					<div className='mt-6 grid grid-cols-2 gap-3'>
						<button
							onClick={() => startOAuth('google')}
							className='flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50'
						>
							
							Google
						</button>
						<button
							onClick={() => startOAuth('github')}
							className='flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50'
						>
							GitHub
						</button>
					</div>
				</div>

				<div className='text-center mt-4'>
					<button
						onClick={() => navigate('/register')}
						className='text-sm text-indigo-600 hover:text-indigo-500'
					>
						Pas encore de compte? S'inscrire
					</button>
				</div>
			</div>
		</div>
	);
}
