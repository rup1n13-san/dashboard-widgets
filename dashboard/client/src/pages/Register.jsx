import { motion } from 'framer-motion';
import { LockIcon, MailIcon, UserIcon, UserPlusIcon } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Register() {
	const [username, setUsername] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [error, setError] = useState('');
	const { register, isRegisterLoading, registerError } = useAuth();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError('');
		if (password !== confirmPassword) {
			setError('Passwords do not match');
			return;
		}
		if (password.length < 8) {
			setError('Password must be at least 8 characters');
			return;
		}
		try {
			await register({ username, email, password, confirmPassword });
			toast.success('Registration successful! Please check your email to verify your account.');
			// after register go to login
			window.location.href = '/login';
		} catch (err) {
			// handled by hook
		}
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
							<UserPlusIcon className='w-8 h-8 text-white' />
						</div>
						<h1 className='text-3xl font-bold text-gray-900 mb-2'>Create Account</h1>
						<p className='text-gray-600'>Join us and start building amazing things</p>
					</div>

					<form onSubmit={handleSubmit} className='space-y-4'>
						<div>
							<label className='block text-sm font-medium text-gray-700 mb-2'>Username</label>
							<div className='relative'>
								<UserIcon className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
								<input
									type='text'
									value={username}
									onChange={(e) => setUsername(e.target.value)}
									className='w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all'
									placeholder='johndoe'
									required
								/>
							</div>
						</div>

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

						<div>
							<label className='block text-sm font-medium text-gray-700 mb-2'>
								Confirm Password
							</label>
							<div className='relative'>
								<LockIcon className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
								<input
									type='password'
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									className='w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all'
									placeholder='••••••••'
									required
								/>
							</div>
						</div>

						{(error || registerError) && (
							<div className='p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm'>
								{error ||
									registerError?.response?.data?.message ||
									'Registration failed. Please try again.'}
							</div>
						)}

						<motion.button
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							type='submit'
							disabled={isRegisterLoading}
							className='w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
						>
							{isRegisterLoading ? 'Creating Account...' : 'Create Account'}
						</motion.button>
					</form>

					<p className='text-center text-sm text-gray-600 mt-6'>
						Already have an account?{' '}
						<Link to='/login' className='text-indigo-600 hover:text-indigo-700 font-medium'>
							Sign in
						</Link>
					</p>
				</div>
			</motion.div>
		</div>
	);
}
