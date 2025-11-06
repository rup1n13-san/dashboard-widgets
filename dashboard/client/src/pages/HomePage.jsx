import { GoogleSearchWidget } from '../components/widgets/GoogleSearchWidget';
import { useAuth } from '../hooks/useAuth';

function HomePage() {
	const { user, logout } = useAuth();

	const handleRemoveWidget = () => {
		console.log('Widget removed');
	};

	const widget = {
		id: 'google-search-1',
		service: 'Google Search',
		title: 'Web Search',
		color: '#4285F4'
	};

	return (
		<div className='min-h-screen bg-linear-gradient-to-br from-gray-50 to-gray-100 p-6'>
			<div className='max-w-7xl mx-auto'>
				{/* Header */}
				<div className='mb-8 flex items-center justify-between w-full'>
					<div>
						<h1 className='text-3xl font-bold text-gray-900 mb-2'>My Dashboard</h1>
						<p className='text-gray-600'>Test Google Search Widget</p>
					</div>
					<div className='flex items-center gap-4'>
						{user ? (
							<div className='flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm'>
								<div className='text-sm text-gray-700'>{user.email}</div>
								<button
									onClick={logout}
									className='ml-2 px-3 py-1 bg-red-50 text-red-600 rounded-md text-sm hover:bg-red-100'
								>
									Logout
								</button>
							</div>
						) : (
							<div className='text-sm text-gray-500'>Not signed in</div>
						)}
					</div>
				</div>

				{/* Widget Test Area */}
				<div className='max-w-xl mx-auto'>
					<GoogleSearchWidget widget={widget} onRemove={handleRemoveWidget} />
				</div>
			</div>
		</div>
	);
}

export default HomePage;
