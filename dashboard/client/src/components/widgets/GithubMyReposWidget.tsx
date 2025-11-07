import { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { X } from 'lucide-react';

export default function GithubMyReposWidget({ instance, onDelete }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  // Vérifie si l'utilisateur est connecté à GitHub
  const checkConnection = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/github/repositories'); // backend doit renvoyer 401 si non connecté
      setRepos(res.data || []);
      setConnected(true);
    } catch (e) {
      if (e.response && e.response.status === 401) {
        setConnected(false);
      } else {
        console.error(e);
        setError('Impossible de récupérer vos dépôts GitHub.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleConnect = () => {
    window.location.href = `${axiosClient.defaults.baseURL}/github/connect`;
  };

  return (
    <div className="p-3 bg-gray-50 rounded space-y-3">
      {!connected && (
        <div className="flex flex-col items-start gap-2">
          <div className="text-sm text-gray-500">
            Vous n'êtes pas connecté à GitHub.
          </div>
          <button
            onClick={handleConnect}
            className="px-3 py-2 bg-purple-600 text-white rounded"
          >
            Se connecter à GitHub
          </button>
        </div>
      )}

      {error && <div className="text-sm text-red-500">{error}</div>}

      {loading ? (
        <div className="text-sm text-gray-500">Chargement...</div>
      ) : (
        connected && (
          <ul className="space-y-2">
            {repos.map((r) => (
              <li key={r.url} className="p-2 border rounded">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-sm text-blue-600"
                >
                  {r.name}
                </a>
                <div className="text-xs text-gray-500">{r.description}</div>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
