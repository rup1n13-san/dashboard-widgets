import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { useWidgets } from '../../context/WidgetsContext';

export default function GithubCommitsWidget({ widget, instance, onRefresh }) {
	const [commits, setCommits] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [owner, setOwner] = useState(instance?.config?.owner || '');
	const [repo, setRepo] = useState(instance?.config?.repo || '');

	const widgetsCtx = useWidgets();

	const fetchCommits = useCallback(
		async (o, r) => {
			if (!o || !r) return;
			setLoading(true);
			setError(null);
			try {
				const res = await axiosClient.get('/github/commits', { params: { owner: o, repo: r } });
				setCommits(res.data || []);
				if (onRefresh) onRefresh(instance?.id);
			} catch (e) {
				console.error(e);
				setError('Impossible de récupérer les commits');
			} finally {
				setLoading(false);
			}
		},
		[instance?.id, onRefresh]
	);

	useEffect(() => {
		if (instance?.config?.owner && instance?.config?.repo) {
			fetchCommits(instance.config.owner, instance.config.repo);
		}
	}, [instance?.config?.owner, instance?.config?.repo, fetchCommits]);

	const handleSaveAndFetch = async () => {
		if (!owner || !repo) return;
		try {
			await widgetsCtx.updateWidget(instance.id, { config: { owner, repo } });
			fetchCommits(owner, repo);
		} catch (e) {
			console.error(e);
			setError('Impossible d\u2019enregistrer la configuration');
		}
	};

	return (
		<div>
			{!(instance?.config?.owner && instance?.config?.repo) && (
				<div className='mb-3'>
					<label className='text-xs text-gray-500'>Owner / Repo</label>
					<div className='flex gap-2 mt-2'>
						<input
							value={owner}
							onChange={(e) => setOwner(e.target.value)}
							className='px-3 py-2 border rounded'
							placeholder='owner'
						/>
						<input
							value={repo}
							onChange={(e) => setRepo(e.target.value)}
							className='px-3 py-2 border rounded'
							placeholder='repo'
						/>
						<button
							onClick={handleSaveAndFetch}
							className='px-3 py-2 bg-purple-600 text-white rounded'
						>
							Save
						</button>
					</div>
				</div>
			)}

			{error && <div className='text-sm text-red-500'>{error}</div>}

			{loading ? (
				<div className='text-sm text-gray-500'>Chargement...</div>
			) : (
				<ul className='space-y-2'>
					{commits.map((c, i) => (
						<li key={i} className='p-3 bg-gray-50 rounded'>
							<div className='font-medium text-sm'>{c.message}</div>
							<div className='text-xs text-gray-500'>
								{c.author} — {new Date(c.date).toLocaleString()}
							</div>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
