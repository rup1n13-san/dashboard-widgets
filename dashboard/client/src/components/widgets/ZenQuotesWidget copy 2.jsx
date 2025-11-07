import { Clock, RefreshCw, Settings, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import axiosClient from '../../api/axiosClient';

const MIN_REFRESH_MS = 2 * 60 * 1000; // 2 minutes

export default function ZenQuotesWidget({ widget, instance, onDelete, onRefresh, onSettings }) {
	const [quote, setQuote] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	const isMountedRef = useRef(true);
	const lastFetchRef = useRef(0);

	const fetchQuote = async (manual = false) => {
		if (isLoading) return;

		if (manual) {
			const now = Date.now();
			const sinceLast = now - (lastFetchRef.current || 0);
			if (sinceLast < MIN_REFRESH_MS) {
				const remaining = Math.ceil((MIN_REFRESH_MS - sinceLast) / 1000);
				setError(`Veuillez attendre ${remaining}s avant de rafraîchir`);
				return;
			}
		}

		setIsLoading(true);
		setError(null);

		try {
			const { data } = await axiosClient.get('/zenquotes/random');

			if (isMountedRef.current) {
				setQuote(data);
				lastFetchRef.current = Date.now();
				onRefresh?.(instance?.id);
			}
		} catch (err) {
			if (isMountedRef.current) {
				console.error('Erreur ZenQuotes:', err);
				if (err.response?.status === 429) {
					setError('Trop de requêtes. Veuillez patienter...');
				} else {
					setError('Impossible de charger la citation');
				}
			}
		} finally {
			if (isMountedRef.current) {
				setIsLoading(false);
			}
		}
	};

	useEffect(() => {
		isMountedRef.current = true;
		fetchQuote(); // une seule fois
		return () => {
			isMountedRef.current = false;
		};

	}, []);

	return (
		<div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
			{/* Header */}
			<div className='flex items-start justify-between mb-4'>
				<div className='flex items-center gap-3'>
					<div className='w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-emerald-500'>
						ZQ
					</div>
					<div>
						<h3 className='font-semibold text-gray-900'>{widget?.displayName ?? 'Zen Quotes'}</h3>
						<p className='text-xs text-gray-500'>{widget?.description ?? 'Citation inspirante'}</p>
					</div>
				</div>

				<div className='flex items-center gap-1'>
					<button
						onClick={() => fetchQuote(true)}
						disabled={isLoading}
						className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed'
						title='Actualiser maintenant'
					>
						<RefreshCw
							className={`w-4 h-4 text-gray-600 group-hover:text-gray-900 ${
								isLoading ? 'animate-spin' : ''
							}`}
						/>
					</button>
					<button
						className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
						onClick={() => onSettings?.(instance?.id)}
						title='Paramètres'
					>
						<Settings className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
					</button>
					<button
						onClick={() => onDelete?.(instance?.id)}
						className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
						title='Supprimer'
					>
						<X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
					</button>
				</div>
			</div>

			{/* Content */}
			<div>
				{error && <div className='text-sm text-red-500 mb-3 p-2 bg-red-50 rounded-lg'>{error}</div>}

				{quote ? (
					<div className='space-y-3'>
						<p className='text-lg text-gray-800 italic leading-relaxed'>"{quote.quote}"</p>
						<p className='text-sm text-gray-600 font-medium'>— {quote.author}</p>
					</div>
				) : (
					!error && (
						<div className='text-sm text-gray-500 flex items-center gap-2'>
							<RefreshCw className='w-4 h-4 animate-spin' />
							Chargement...
						</div>
					)
				)}

				{/* Footer Info (manual refresh only) */}
				<div className='mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400'>
					<div className='flex items-center gap-1'>
						<Clock className='w-3 h-3' />
						<span>Refresh: 2 min (manuel)</span>
					</div>
					<div>
						{Date.now() - lastFetchRef.current < MIN_REFRESH_MS ? (
							<span className='text-emerald-600'>Cooldown actif</span>
						) : (
							<span className='text-gray-400'>Prêt</span>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
