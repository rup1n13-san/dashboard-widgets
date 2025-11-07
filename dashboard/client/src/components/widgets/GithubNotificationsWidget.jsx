import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { servicesApi } from '../../api/servicesApi';

export default function GithubNotificationsWidget({ widget, instance, onRefresh }) {
	const [notifications, setNotifications] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [isConnected, setIsConnected] = useState(true);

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
			// If backend indicates user is not connected (BadRequest from getUserToken) or unauthorized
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
	}, [fetchNotifications]);

	const handleConnect = async () => {
		try {
			// Use service id from widget.service to request a connect URL from backend
			const serviceId = widget?.service?.id;
			if (!serviceId) throw new Error('Service id missing');
			// Try to call the generic services API connect helper (some projects
			// implement an endpoint that returns the connect URL). If that isn't
			// available, fall back to the GitHub-specific connect endpoint.
			try {
				const res = await servicesApi.connectService(serviceId);
				const url = res.data?.url || res.data;
				if (!url) throw new Error('No connect URL returned');
				window.open(url, '_self');
				return;
			} catch (e) {
				console.error('servicesApi.connectService fallback', e);
				// fallback: open the backend GitHub connect route directly. This
				// route expects the backend to redirect to GitHub and may require the
				// user to be authenticated client-side (token sent by XHR won't be
				// present on navigation). In that case the backend may accept a
				// `state` param with the user id to link the callback — we don't
				// have the user id here, so just open the route which works in many
				// dev setups when the backend uses cookies or public connect flow.
				const backend = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
				window.open(`${backend}/github/connect`, '_self');
			}
		} catch (e) {
			console.error(e);
			setError('Impossible de démarrer le processus de connexion');
		}
	};

	const toHtmlUrl = (apiUrl, repository) => {
		if (!apiUrl) return repository ? `https://github.com/${repository}` : null;
		try {
			// Typical API URLs are like: https://api.github.com/repos/:owner/:repo/issues/123
			// Convert to https://github.com/:owner/:repo/issues/123
			const u = new URL(apiUrl);
			let path = u.pathname;
			// Remove the /repos prefix
			path = path.replace(/^\/repos\//, '/');
			// Convert '/pulls/' to '/pull/' for HTML URLs
			path = path.replace('/pulls/', '/pull/');
			return `https://github.com${path}`;
		} catch (e) {
			console.error('toHtmlUrl error', e);
			return null;
		}
	};

	return (
		<div>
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
				<div className='text-sm text-gray-500'>Chargement...</div>
			) : (
				<div>
					<div className='flex items-center justify-between mb-2'>
						<div className='text-sm text-gray-600'>Notifications GitHub</div>
						<div className='flex items-center gap-2'>
							<div className='text-xs text-gray-500'>
								{notifications.filter((n) => n.unread).length} non lus
							</div>
							<button
								onClick={fetchNotifications}
								className='px-2 py-1 bg-gray-100 rounded text-xs'
							>
								Refresh
							</button>
						</div>
					</div>

					{notifications.length === 0 ? (
						<div className='text-sm text-gray-500'>Aucune notification.</div>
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
