// src/components/widgets/TrelloBoardsWidget.jsx
import { useEffect, useState } from 'react';
import { RefreshCw, Settings, X, Trello, Plug } from 'lucide-react'; // Ajout de Plug
// 🌟 IMPORTANT : Import de la fonction pour obtenir l'URL de connexion
import { fetchTrelloBoards, getTrelloConnectUrl } from '../../api/trello.api'; 

// Composant pour afficher un tableau Trello (Inchangé)
const BoardItem = ({ board }) => (
    <a 
        href={board.url} 
        target="_blank" 
        rel="noopener noreferrer" 
        className='block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-100'
    >
        <h4 className='font-medium text-blue-600 truncate'>{board.name}</h4>
        <p className='text-xs text-gray-500 mt-1'>
            {board.isStarred ? '⭐️ Starred' : 'Recent Board'}
        </p>
    </a>
);


export function TrelloBoardsWidget({ widget, onRemove, onRefresh }) {
    const [boards, setBoards] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    // 🌟 NOUVEAU : État pour vérifier la connexion
    const [isConnected, setIsConnected] = useState(true); 

    const loadBoards = async () => {
        setIsLoading(true);
        setError(null);
        setIsConnected(true); // Optimiste : on assume qu'on est connecté au départ
        
        try {
            const data = await fetchTrelloBoards();
            setBoards(data.slice(0, 5));
            setIsConnected(true); // Confirmation de la connexion
        } catch (err) {
            console.error('Trello Boards Error:', err);
            setBoards([]);
            
            // 🚨 LOGIQUE D'ERREUR 500 : On suppose qu'un échec de chargement signifie un problème de token
            const status = err.response?.status;
            if (status === 401 || status === 403 || status === 500) {
                // Si l'erreur est liée à l'authentification/serveur, afficher l'interface de connexion
                setIsConnected(false);
                setError('Connection Trello requise.'); 
            } else {
                 setError('Échec du chargement des tableaux. Erreur serveur.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadBoards();
    }, []);

    const handleRefresh = () => {
        loadBoards();
    };
    
    // 🌟 Nouvelle fonction pour rediriger l'utilisateur vers Trello
    const handleConnectTrello = () => {
        const trelloConnectUrl = getTrelloConnectUrl();
        window.location.href = trelloConnectUrl;
    };

    // --- Rendu de l'interface ---
    return (
        <div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
            {/* Header (Même logique que précédemment) */}
            <div className='flex items-start justify-between mb-4'>
                <div className='flex items-center gap-3'>
                    <div className='w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-[#0079BF]'>
                        <Trello className='w-4 h-4' />
                    </div>
                    <div>
                        <h3 className='font-semibold text-gray-900'>{widget.title}</h3>
                        <p className='text-xs text-gray-500'>Trello Boards</p>
                    </div>
                </div>
                <div className='flex items-center gap-1'>
                    {/* Boutons de contrôle (Affichés uniquement si connecté ou en chargement) */}
                    {(isConnected || isLoading) && (
                        <button
                            onClick={handleRefresh}
                            className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <RefreshCw className='w-4 h-4 text-gray-600 animate-spin' />
                            ) : (
                                <RefreshCw className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
                            )}
                        </button>
                    )}
                    <button className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'>
                        <Settings className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
                    </button>
                    <button
                        onClick={() => onRemove(widget.id)}
                        className='p-1.5 rounded-lg hover:bg-red-50 transition-colors group'
                    >
                        <X className='w-4 h-4 text-red-600 group-hover:text-red-700' />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className='space-y-3'>
                {/* 🌟 VUE "NON CONNECTÉ" 🌟 */}
                {!isConnected && (
                    <div className='text-center p-4 bg-red-50 rounded-lg border border-red-200'>
                        <Plug className='w-8 h-8 mx-auto text-red-500 mb-2' />
                        <p className='text-sm font-semibold text-red-700 mb-3'>
                            {error || "Ce widget nécessite une connexion à Trello."}
                        </p>
                        <button
                            onClick={handleConnectTrello}
                            className='w-full bg-[#0079BF] hover:bg-[#026aa7] text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2'
                        >
                            <Trello className='w-4 h-4' />
                            Connecter Trello
                        </button>
                    </div>
                )}

                {/* VUE "CONNECTÉ/EN CHARGEMENT" */}
                {isConnected && (
                    <>
                        {isLoading && <p className='text-sm text-gray-500'>Chargement des tableaux...</p>}
                        {error && <p className='text-sm text-red-500'>{error}</p>}
                        
                        {!isLoading && !error && boards.length === 0 && (
                            <p className='text-sm text-gray-500'>Aucun tableau Trello trouvé.</p>
                        )}

                        {!isLoading && !error && boards.length > 0 && boards.map(board => (
                            <BoardItem key={board.id} board={board} />
                        ))}

                        {!isLoading && !error && boards.length > 0 && (
                            <p className='text-xs text-gray-400 mt-2'>Affichage de {boards.length} tableaux.</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}