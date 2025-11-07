import { Clock, RefreshCw, Settings, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import axiosClient from '../../api/axiosClient';

export default function ZenQuotesWidget({ widget, instance, onDelete, onRefresh, onSettings }) {
	const [quote, setQuote] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	const isMountedRef = useRef(true);
	const lastFetchRef = useRef(0);

	// fonction de fetch (stable)
	const fetchQuote = async (manual = false) => {
		if (isLoading) return;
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
				setError('Impossible de charger la citation');
			}
		} finally {
			if (isMountedRef.current) setIsLoading(false);
		}
	};

	// ✅ 1️⃣ Fetch au montage
	useEffect(() => {
		isMountedRef.current = true;
		fetchQuote();
		return () => {
			isMountedRef.current = false;
		};
	}, []);

	// ✅ 2️⃣ Auto-refresh via setInterval (basé sur widget.refreshRate)
	useEffect(() => {
		if (!widget?.refreshRate) return; // pas d'auto-refresh

		const interval = setInterval(() => {
			fetchQuote();
		}, widget.refreshRate * 1000);

		// Nettoyage quand le widget se démonte
		return () => clearInterval(interval);
	}, [widget?.refreshRate]); // se relance SEULEMENT si la fréquence change

	return (
		<div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg'>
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

				{/* Footer Info */}
				<div className='mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400'>
					<div className='flex items-center gap-1'>
						<Clock className='w-3 h-3' />
						<span>
							Auto-refresh :{' '}
							{widget?.refreshRate ? `${widget.refreshRate}s` : 'désactivé (manuel uniquement)'}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}


