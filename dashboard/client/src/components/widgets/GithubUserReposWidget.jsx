import { useState } from 'react';
import { RefreshCw, Search, Settings, X, GitBranch, Star, GitFork } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

export default function GithubUserReposWidget({ widget, instance, onDelete }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [username, setUsername] = useState(instance?.config?.username || '');
  const [showModal, setShowModal] = useState(false);

  const fetchRepos = async () => {
    if (!username.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get(`/github/repositories/${username}`);
      setRepos(res.data || []);
      setShowModal(true);
    } catch (e) {
      console.error(e);
      setError('Impossible de récupérer les dépôts pour cet utilisateur.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchRepos();
    }
  };

  const handleRefresh = () => {
    setUsername('');
    setRepos([]);
    setError(null);
  };

  return (
    <>
      <div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
        {/* Header */}
        <div className='flex items-start justify-between mb-4'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-gray-900'>
              <GitBranch className='w-4 h-4' />
            </div>
            <div>
              <h3 className='font-semibold text-gray-900'>GitHub Repos</h3>
              <p className='text-xs text-gray-500'>User Repositories</p>
            </div>
          </div>
          <div className='flex items-center gap-1'>
            <button
              onClick={handleRefresh}
              className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
              title='Réinitialiser'
            >
              <RefreshCw className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
            </button>
            <button 
              className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
              title='Paramètres'
            >
              <Settings className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
            </button>
            <button
              onClick={() => onDelete(instance?.id)}
              className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
              title='Supprimer'
            >
              <X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className='space-y-3'>
          <div className='relative'>
            <input
              type='text'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder='GitHub username...'
              className='w-full px-4 py-2 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400'
            />
            <button
              onClick={fetchRepos}
              className='absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-gray-200 transition-colors group'
              disabled={loading}
            >
              {loading ? (
                <RefreshCw className='w-4 h-4 text-gray-600 animate-spin' />
              ) : (
                <Search className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
              )}
            </button>
          </div>

          {error && (
            <div className='text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg'>
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Results Modal */}
      {showModal && repos.length > 0 && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50'>
          <div className='bg-white rounded-xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto'>
            <div className='flex justify-between items-center mb-6'>
              <div>
                <h2 className='text-xl font-semibold text-gray-900'>
                  Repositories de @{username}
                </h2>
                <p className='text-sm text-gray-500 mt-1'>
                  {repos.length} {repos.length > 1 ? 'dépôts trouvés' : 'dépôt trouvé'}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
              >
                <X className='w-5 h-5 text-gray-600 group-hover:text-gray-900' />
              </button>
            </div>

            <div className='space-y-4'>
              {repos.map((r) => (
                <a
                  key={r.url}
                  href={r.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='block p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200 hover:border-gray-300'
                >
                  <div className='flex items-start justify-between mb-2'>
                    <h3 className='text-lg font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-2'>
                      <GitBranch className='w-4 h-4' />
                      {r.name}
                    </h3>
                  </div>
                  
                  {r.description && (
                    <p className='text-sm text-gray-600 mb-3'>{r.description}</p>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// import { useState } from 'react';
// import axiosClient from '../../api/axiosClient';
// import { X } from 'lucide-react';

// export default function GithubUserReposWidget({ instance, onDelete }) {
//   const [repos, setRepos] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [username, setUsername] = useState(instance?.config?.username || '');

//   const fetchRepos = async (user) => {
//     if (!user) return;
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await axiosClient.get(`/github/repositories/${user}`);
//       setRepos(res.data || []);
//     } catch (e) {
//       console.error(e);
//       setError('Impossible de récupérer les dépôts pour cet utilisateur.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSaveAndFetch = () => {
//     if (!username) return;
//     fetchRepos(username);
//   };

//   return (
//     <div className="p-3 bg-gray-50 rounded space-y-3">
//       <div className="flex gap-2">
//         <input
//           value={username}
//           onChange={(e) => setUsername(e.target.value)}
//           className="flex-1 px-3 py-2 border rounded"
//           placeholder="GitHub username"
//         />
//         <button
//           onClick={handleSaveAndFetch}
//           className="px-3 py-2 bg-purple-600 text-white rounded"
//         >
//           Chercher
//         </button>
//       </div>

//       {error && <div className="text-sm text-red-500">{error}</div>}

//       {loading ? (
//         <div className="text-sm text-gray-500">Chargement...</div>
//       ) : (
//         <ul className="space-y-2">
//           {repos.map((r) => (
//             <li key={r.url} className="p-2 border rounded">
//               <a
//                 href={r.url}
//                 target="_blank"
//                 rel="noreferrer"
//                 className="font-medium text-sm text-blue-600"
//               >
//                 {r.name}
//               </a>
//               <div className="text-xs text-gray-500">{r.description}</div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }
