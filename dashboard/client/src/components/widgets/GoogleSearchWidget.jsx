import { RefreshCw, Search, Settings, X } from 'lucide-react';
import { useState } from 'react';
import axiosClient from '../../api/axiosClient';

const GoogleSearchWidget = ({ widget, instance, onDelete }) => {
	const [searchQuery, setSearchQuery] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [results, setResults] = useState(null);
	const [showModal, setShowModal] = useState(false);

	const handleSearch = async (e) => {
		e.preventDefault();
		if (!searchQuery.trim()) return;

		setIsLoading(true);
		try {
			const { data } = await axiosClient.get('/google-search', {
				params: { query: searchQuery }
			});
			setResults(data);
			setShowModal(true);
		} catch (error) {
			console.error('Search error:', error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<>
			<div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
				{/* Header */}
				<div className='flex items-start justify-between mb-4'>
					<div className='flex items-center gap-3'>
						<div className='w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-[#4285F4]'>
							GS
						</div>
						<div>
							<h3 className='font-semibold text-gray-900'>Google Search</h3>
							<p className='text-xs text-gray-500'>Web Search</p>
						</div>
					</div>
					<div className='flex items-center gap-1'>
						<button
							onClick={() => setSearchQuery('')}
							className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
						>
							<RefreshCw className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
						</button>
						<button className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'>
							<Settings className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
						</button>
						<button
							onClick={() => onDelete(instance?.id)}
							className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
						>
							<X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
						</button>
					</div>
				</div>

				{/* Search Form */}
				<form onSubmit={handleSearch} className='relative'>
					<input
						type='text'
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder='Search on Google...'
						className='w-full px-4 py-2 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400'
					/>
					<button
						type='submit'
						className='absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-gray-200 transition-colors group'
						disabled={isLoading}
					>
						{isLoading ? (
							<RefreshCw className='w-4 h-4 text-gray-600 animate-spin' />
						) : (
							<Search className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
						)}
					</button>
				</form>
			</div>

			{/* Results Modal */}
			{showModal && results && (
				<div className='fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50'>
					<div className='bg-white rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto'>
						<div className='flex justify-between items-center mb-6'>
							<h2 className='text-xl font-semibold text-gray-900'>Search Results</h2>
							<button
								onClick={() => setShowModal(false)}
								className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
							>
								<X className='w-5 h-5 text-gray-600 group-hover:text-gray-900' />
							</button>
						</div>

						<div className='space-y-4'>
							{results.items?.map((item, index) => (
								<a
									key={index}
									href={item.link}
									target='_blank'
									rel='noopener noreferrer'
									className='block p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors'
								>
									<p className='text-sm text-gray-500 mb-1'>{item.displayLink}</p>
									<h3 className='text-lg font-semibold text-blue-600 hover:text-blue-700 mb-2'>
										{item.title}
									</h3>
									<p className='text-sm text-gray-600'>{item.snippet}</p>
									{item.thumbnail && (
										<img
											src={item.thumbnail}
											alt={item.title}
											className='mt-2 rounded-lg w-20 h-20 object-cover'
										/>
									)}
								</a>
							))}
						</div>

						<div className='mt-4 text-center text-sm text-gray-500'>
							Found {results.totalResults} results ({results.searchTime.toFixed(2)} seconds)
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default GoogleSearchWidget;
