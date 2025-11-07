import { useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { X } from 'lucide-react';

export default function GithubUserReposWidget({ instance, onDelete }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [username, setUsername] = useState(instance?.config?.username || '');

  const fetchRepos = async (user) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get(`/github/repositories/${user}`);
      setRepos(res.data || []);
    } catch (e) {
      console.error(e);
      setError('Impossible de récupérer les dépôts pour cet utilisateur.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndFetch = () => {
    if (!username) return;
    fetchRepos(username);
  };

  return (
    <div className="p-3 bg-gray-50 rounded space-y-3">
      <div className="flex gap-2">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="flex-1 px-3 py-2 border rounded"
          placeholder="GitHub username"
        />
        <button
          onClick={handleSaveAndFetch}
          className="px-3 py-2 bg-purple-600 text-white rounded"
        >
          Chercher
        </button>
      </div>

      {error && <div className="text-sm text-red-500">{error}</div>}

      {loading ? (
        <div className="text-sm text-gray-500">Chargement...</div>
      ) : (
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
      )}
    </div>
  );
}


// import { useCallback, useEffect, useState } from 'react';
// import axiosClient from '../../api/axiosClient';
// import { useWidgets } from '../../context/WidgetsContext';
// import { X } from 'lucide-react';


// export default function GithubReposWidget({ widget, instance, onRefresh , onDelete}) {
//   const [repos, setRepos] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [username, setUsername] = useState(instance?.config?.username || '');

//   const widgetsCtx = useWidgets();

//   const fetchRepos = useCallback(async (user) => {
//     if (!user) return;
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await axiosClient.get('/github/repositories', { params: { username: user } });
//       setRepos(res.data || []);
//       if (onRefresh) onRefresh(instance?.id);
//     } catch (e) {
//       console.error(e);
//       setError('Impossible de récupérer les dépôts');
//     } finally {
//       setLoading(false);
//     }
//   }, [instance?.id, onRefresh]);

//   useEffect(() => {
//     if (instance?.config?.username) {
//       fetchRepos(instance.config.username);
//     }
//   }, [instance?.config?.username, fetchRepos]);

//   const handleSaveAndFetch = async () => {
//     if (!username) return;
//     try {
//       await widgetsCtx.updateWidget(instance.id, { config: { username } });
//       fetchRepos(username);
//     } catch (e) {
//       console.error(e);
//       setError('Impossible d\u2019enregistrer la configuration');
//     }
//   };

//   return (
//     <div>
//       {!instance?.config?.username && (
//         <div className="mb-3">
//           <button
// 							onClick={() => onDelete(instance?.id)}
// 							className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
// 						>
// 							<X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
// 						</button>
//           <label className="text-xs text-gray-500">GitHub username</label>
//           <div className="flex gap-2 mt-2">             
//             <input value={username} onChange={(e) => setUsername(e.target.value)} className="flex-1 px-3 py-2 border rounded" placeholder="ex: octocat" />
//             <button onClick={handleSaveAndFetch} className="px-3 py-2 bg-purple-600 text-white rounded">Save</button>
//           </div>
//         </div>
//       )}

//       {error && <div className="text-sm text-red-500">{error}</div>}
//        {loading ? (
//         <div className="text-sm text-gray-500">Chargement...</div>
//       ) : (
//         <ul className="space-y-2">
//           {repos.map((r) => (
//             <li key={r.url} className="p-3 bg-gray-50 rounded">
//               <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-sm text-blue-600">{r.name}</a>
//               <div className="text-xs text-gray-500">{r.description}</div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }
