import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Header = ({ onAddWidget, onToggleSidebar }) => {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	return (
		<header className='sticky top-0 z-20 bg-white border-b border-gray-200 px-4 md:px-8 py-3 md:py-4'>
			<div className='flex items-center justify-between'>
				<div className='flex items-center gap-3'>
					{/* Mobile menu button */}
					<button
						onClick={onToggleSidebar}
						className='md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100'
						aria-label='Toggle sidebar'
					>
						<svg
							className='w-6 h-6'
							viewBox='0 0 24 24'
							fill='none'
							xmlns='http://www.w3.org/2000/svg'
						>
							<path
								d='M4 6H20M4 12H20M4 18H20'
								stroke='currentColor'
								strokeWidth='2'
								strokeLinecap='round'
								strokeLinejoin='round'
							/>
						</svg>
					</button>

					{/* Search */}
					<div className='hidden sm:flex items-center gap-3 bg-gray-50 px-3 py-2 rounded-lg w-72 md:w-80'>
						<svg className='w-4 h-4 text-gray-400' viewBox='0 0 20 20' fill='none'>
							<circle cx='9' cy='9' r='6' stroke='currentColor' strokeWidth='2' />
							<path d='M13 13L17 17' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
						</svg>
						<input
							type='text'
							placeholder='Search widgets...'
							className='bg-transparent border-none outline-none w-full text-sm text-gray-900 placeholder-gray-400'
						/>
					</div>
				</div>

				{/* actions */}
				<div className='flex items-center gap-4'>
					{/* Add Widget Button */}

					{/* Logout Button */}
					<button
						onClick={() => {
							logout();
							navigate('/login', { replace: true });
						}}
						className='inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors'
					>
						<svg className='w-5 h-5' viewBox='0 0 20 20' fill='currentColor'>
							<path
								fillRule='evenodd'
								d='M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z'
								clipRule='evenodd'
							/>
						</svg>
						<span>Se déconnecter</span>
					</button>

					{/* User Menu */}
					{user && (
						<div className='border-l border-gray-200 pl-4'>
							<div className='flex items-center gap-3 cursor-pointer'>
								<div className='text-right hidden sm:block'>
									<div className='text-sm font-medium text-gray-900'>{user.username}</div>
									<div className='text-xs text-gray-500'>{user.email}</div>
								</div>
								<div className='w-9 h-9 rounded-full bg-purple-600 text-white flex items-center justify-center font-semibold text-sm'>
									{user.username ? user.username.charAt(0).toUpperCase() : 'U'}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</header>
	);
};

export default Header;
