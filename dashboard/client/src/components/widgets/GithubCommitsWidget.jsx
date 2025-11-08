import { useCallback, useEffect, useState, useRef } from 'react';
import { RefreshCw, Settings, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useWidgets } from '../../context/WidgetsContext';

export default function GithubCommitsWidget({ widget, instance, onRefresh, onDelete, onSettings }) {
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [owner, setOwner] = useState(instance?.config?.owner || '');
  const [repo, setRepo] = useState(instance?.config?.repo || '');

  const isMountedRef = useRef(true);
  const widgetsCtx = useWidgets();

  const fetchCommits = useCallback(
    async (o, r) => {
      if (!o || !r) return;
      setLoading(true);
      setError(null);
      try {
        const res = await axiosClient.get('/github/commits', { params: { owner: o, repo: r } });
        if (isMountedRef.current) {
          setCommits(res.data || []);
          if (onRefresh) onRefresh(instance?.id);
        }
      } catch (e) {
        console.error(e);
        if (isMountedRef.current) setError('Impossible de récupérer les commits');
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [instance?.id, onRefresh]
  );

  useEffect(() => {
    isMountedRef.current = true;
    if (instance?.config?.owner && instance?.config?.repo) {
      fetchCommits(instance.config.owner, instance.config.repo);
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [instance?.config?.owner, instance?.config?.repo, fetchCommits]);

  const handleSaveAndFetch = async () => {
    if (!owner || !repo) return;
    try {
      await widgetsCtx.updateWidget(instance.id, { config: { owner, repo } });
      fetchCommits(owner, repo);
    } catch (e) {
      console.error(e);
      setError('Impossible d’enregistrer la configuration');
    }
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-purple-200 shadow-lg transition hover:shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-purple-500">
            GH
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{widget?.displayName ?? 'GitHub Commits'}</h3>
            <p className="text-xs text-gray-500">{widget?.description ?? 'Derniers commits d’un repo'}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => fetchCommits(owner, repo)}
            disabled={loading}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group disabled:opacity-50"
            title="Actualiser maintenant"
          >
            <RefreshCw className={`w-4 h-4 text-gray-600 group-hover:text-gray-900 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group"
            onClick={() => onSettings?.(instance?.id)}
            title="Paramètres"
          >
            <Settings className="w-4 h-4 text-gray-600 group-hover:text-gray-900" />
          </button>
          <button
            onClick={() => onDelete?.(instance?.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors group"
            title="Supprimer"
          >
            <X className="w-4 h-4 text-red-600 group-hover:text-red-700" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4">
        {/* Configuration Inputs */}
        <div className="p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
          <label className="text-xs text-gray-500">Owner / Repo</label>
          <div className="flex gap-2 mt-2">
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="px-3 py-2 border rounded flex-1"
              placeholder="owner"
            />
            <input
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              className="px-3 py-2 border rounded flex-1"
              placeholder="repo"
            />
            <button
              onClick={handleSaveAndFetch}
              className="px-3 py-2 bg-purple-600 text-white rounded"
            >
              Save
            </button>
          </div>
        </div>

        {/* Error */}
        {error && <div className="text-sm text-red-500 p-2 bg-red-50 rounded-lg">{error}</div>}

        {/* Commits */}
        {loading ? (
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" /> Chargement...
          </div>
        ) : (
          <ul className="space-y-2 max-h-60 overflow-y-auto">
            {commits.map((c, i) => (
              <li key={i} className="p-3 bg-white rounded-lg shadow-sm border border-gray-100">
                <div className="font-medium text-sm">{c.message}</div>
                <div className="text-xs text-gray-500">
                  {c.author} — {new Date(c.date).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
