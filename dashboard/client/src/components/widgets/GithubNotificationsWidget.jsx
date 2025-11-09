import { Bell, RefreshCw, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function GithubNotificationsWidget({ onDelete, instance, onRefresh }) {
	const [notifications, setNotifications] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [isConnected, setIsConnected] = useState(true);
	const [searchParams, setSearchParams] = useSearchParams();

	useEffect(() => {
		const githubConnected = searchParams.get('github_connected');
		const githubError = searchParams.get('github_error');

		if (githubConnected === 'true') {
			toast.success('GitHub connecté avec succès!');
			setIsConnected(true);
			searchParams.delete('github_connected');
			setSearchParams(searchParams, { replace: true });
			// Refresh notifications after successful connection
			fetchNotifications();
		}

		if (githubError) {
			toast.error(`Erreur: ${githubError}`);
			searchParams.delete('github_error');
			setSearchParams(searchParams, { replace: true });
		}
	}, []);

	const fetchNotifications = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const res = await axiosClient.get('/github/notifications');
			setNotifications(res.data || []);
			setIsConnected(true);
			if (onRefresh) onRefresh(instance?.id);
		} catch (e) {
			console.error(e);
			const status = e?.response?.status;
			if (status === 400 || status === 401) {
				setIsConnected(false);
				setNotifications([]);
			} else {
				setError('Impossible de récupérer les notifications');
			}
		} finally {
			setLoading(false);
		}
	}, [instance?.id, onRefresh]);

	useEffect(() => {
		fetchNotifications();
	}, []);

	const handleConnect = async () => {
		try {
			const res = await axiosClient.get('/github/connect');
			const url = res.data?.url;

			if (!url) {
				throw new Error('URL OAuth non retournée');
			}

			// Redirect to GitHub OAuth
			window.location.href = url;
		} catch (e) {
			console.error('Erreur de connexion GitHub:', e);
			setError('Impossible de démarrer la connexion');
			toast.error('Erreur de connexion GitHub');
		}
	};

	const toHtmlUrl = (apiUrl, repository) => {
		if (!apiUrl) return repository ? `https://github.com/${repository}` : null;
		try {
			const u = new URL(apiUrl);
			let path = u.pathname;
			path = path.replace(/^\/repos\//, '/');
			path = path.replace('/pulls/', '/pull/');
			return `https://github.com${path}`;
		} catch (e) {
			console.log(e);
			return null;
		}
	};

	return (
		<div className='relative p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
			{!isConnected && (
				<div className='mb-3'>
					<div className='text-sm text-gray-600'>
						Vous devez connecter votre compte GitHub pour voir les notifications.
					</div>
					<div className='mt-2'>
						<button onClick={handleConnect} className='px-3 py-2 bg-green-600 text-white rounded'>
							Connecter GitHub
						</button>
					</div>
				</div>
			)}

			{error && <div className='text-sm text-red-500'>{error}</div>}

			{loading ? (
				<div className='text-sm text-gray-500 flex items-center gap-2 justify-center py-8'>
					<RefreshCw className='w-4 h-4 animate-spin' />
					Chargement...
				</div>
			) : (
				<div>
					<div className='flex items-center justify-between mb-4'>
						<div className='flex items-center gap-2'>
							<Bell className='w-5 h-5 text-gray-400' />
							<div className='text-sm font-medium text-gray-700'>Notifications GitHub</div>
						</div>
						<div className='flex items-center gap-3'>
							<div className='flex items-center gap-2'>
								<span className='text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full'>
									{notifications.filter((n) => n.unread).length} non lus
								</span>
								<span className='text-xs text-gray-400'>sur {notifications.length}</span>
							</div>
							<button
								onClick={fetchNotifications}
								disabled={loading}
								className='p-1.5 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50'
								title='Actualiser'
							>
								<RefreshCw className='w-4 h-4 text-gray-500' />
							</button>
						</div>
						<button
							onClick={() => onDelete(instance?.id)}
							className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
							title='Supprimer'
						>
							<X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
						</button>
					</div>

					{notifications.length === 0 ? (
						<div className='text-sm text-gray-500 text-center py-12'>
							<Bell className='w-12 h-12 text-gray-300 mx-auto mb-3' />
							<p>Aucune notification</p>
						</div>
					) : (
						<ul className='space-y-2'>
							{notifications.map((n) => {
								const htmlUrl = toHtmlUrl(n.url, n.repository);
								return (
									<li
										key={n.id}
										className='p-3 bg-gray-50 rounded flex justify-between items-start'
									>
										<div>
											<div className='font-medium text-sm'>{n.subject}</div>
											<div className='text-xs text-gray-500'>
												{n.repository} — {n.type} — {n.unread ? 'non lu' : 'lu'}
											</div>
										</div>
										<div className='flex flex-col items-end gap-2'>
											{htmlUrl ? (
												<a
													href={htmlUrl}
													target='_blank'
													rel='noreferrer'
													className='text-xs text-blue-600'
												>
													Ouvrir
												</a>
											) : (
												<a
													href={`https://github.com/${n.repository}`}
													target='_blank'
													rel='noreferrer'
													className='text-xs text-blue-600'
												>
													Repo
												</a>
											)}
											<div className='text-xs text-gray-400'>
												{n.updatedAt ? new Date(n.updatedAt).toLocaleString() : ''}
											</div>
										</div>
									</li>
								);
							})}
						</ul>
					)}
				</div>
			)}
		</div>
	);
}
