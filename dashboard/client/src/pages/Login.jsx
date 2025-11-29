import { motion } from 'framer-motion';
import { LockIcon, LogInIcon, MailIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Login() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const { login, isLoginLoading, loginError } = useAuth();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();

	useEffect(() => {
		if (searchParams.get('emailVerified')) {
			toast.success('Email vérifié avec succès! Vous pouvez maintenant vous connecter.');
		}
	}, [searchParams]);

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			const success = await login({ email, password });
			if (success) {
				navigate('/');
			}
		} catch (err) {
			// error state handled by hook
		}
	};

	const handleOAuthLogin = (provider) => {
		window.location.href = `http://localhost:8080/auth/${provider}`;
	};

	return (
		<div className='min-h-screen w-full bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4'>
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				className='w-full max-w-md'
			>
				<div className='bg-white rounded-2xl shadow-xl p-8 border border-gray-100'>
					<div className='text-center mb-8'>
						<div className='w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4'>
							<LogInIcon className='w-8 h-8 text-white' />
						</div>
						<h1 className='text-3xl font-bold text-gray-900 mb-2'>Welcome Back</h1>
						<p className='text-gray-600'>Sign in to access your dashboard</p>
					</div>

					<form onSubmit={handleSubmit} className='space-y-4'>
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-2'>Email Address</label>
							<div className='relative'>
								<MailIcon className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
								<input
									type='email'
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									className='w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all'
									placeholder='you@example.com'
									required
								/>
							</div>
						</div>

						<div>
							<label className='block text-sm font-medium text-gray-700 mb-2'>Password</label>
							<div className='relative'>
								<LockIcon className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
								<input
									type='password'
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									className='w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all'
									placeholder='••••••••'
									required
								/>
							</div>
						</div>

						{loginError && (
							<div className='p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm'>
								{loginError?.response?.data?.message || 'Login failed. Please try again.'}
							</div>
						)}

						<motion.button
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							type='submit'
							disabled={isLoginLoading}
							className='w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
						>
							{isLoginLoading ? 'Signing in...' : 'Sign In'}
						</motion.button>
					</form>

					<div className='relative my-6'>
						<div className='absolute inset-0 flex items-center'>
							<div className='w-full border-t border-gray-200'></div>
						</div>
						<div className='relative flex justify-center text-sm'>
							<span className='px-4 bg-white text-gray-500'>Or continue with</span>
						</div>
					</div>

					<div className='grid grid-cols-2 gap-3'>
						<motion.button
							onClick={() => handleOAuthLogin('google')}
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							className='flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all'
						>
							<svg className='w-5 h-5' viewBox='0 0 24 24'>
								{/* google svg */}
							</svg>
							<span className='text-sm font-medium text-gray-700'>Google</span>
						</motion.button>
						<motion.button
							onClick={() => handleOAuthLogin('github')}
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							className='flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all'
						>
							<svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
								{/* github svg */}
							</svg>
							<span className='text-sm font-medium text-gray-700'>GitHub</span>
						</motion.button>
					</div>

					<p className='text-center text-sm text-gray-600 mt-6'>
						Don't have an account?{' '}
						<Link to='/register' className='text-indigo-600 hover:text-indigo-700 font-medium'>
							Sign up
						</Link>
					</p>
				</div>
			</motion.div>
		</div>
	);
}
