// src/components/widgets/TrelloCardsWidget.jsx
import { useEffect, useState } from 'react';
import { RefreshCw, Settings, X, Trello, HardHat } from 'lucide-react';
import { fetchTrelloCards, fetchTrelloBoards } from '../../api/trello.api'; 

const CardItem = ({ card }) => (
    <a 
        href={card.url} 
        target="_blank" 
        rel="noopener noreferrer" 
        className='block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-100'
    >
        <h4 className='font-medium text-gray-900 truncate'>{card.name}</h4>
        <p className='text-xs text-gray-500 mt-1'>
            {new Date(card.dateLastActivity).toLocaleDateString()}
        </p>
    </a>
);

export function TrelloCardsWidget({ widget, onRemove, onRefresh }) {
    // Dans une implémentation complète, 'boardId' serait dans widget.config
    const [boardId, setBoardId] = useState(''); 
    const [cards, setCards] = useState([]);
    const [boards, setBoards] = useState([]); // Pour le menu de configuration
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showSettings, setShowSettings] = useState(false);

    // Charger les cartes
    const loadCards = async (currentBoardId) => {
        if (!currentBoardId) return;
        
        setIsLoading(true);
        setError(null);
        try {
            const data = await fetchTrelloCards(currentBoardId);
            setCards(data.slice(0, 5)); // Afficher max 5 cartes
        } catch (err) {
            console.error('Trello Cards Error:', err);
            setError('Failed to load cards. Check board ID or Trello connection.');
            setCards([]);
        } finally {
            setIsLoading(false);
        }
    };

    // Charger la liste des tableaux (pour la configuration)
    const loadBoardsList = async () => {
        try {
            const data = await fetchTrelloBoards();
            setBoards(data);
        } catch (err) {
            console.error('Failed to load boards list for config:', err);
        }
    }

    useEffect(() => {
        // Initialiser l'ID du tableau si l'instance le contient déjà
        if (widget.config?.boardId) {
            setBoardId(widget.config.boardId);
            loadCards(widget.config.boardId);
        }
        loadBoardsList();
    }, [widget.config?.boardId]);

    const handleSelectBoard = (e) => {
        const newBoardId = e.target.value;
        setBoardId(newBoardId);
        // Ici, vous devriez appeler une fonction `onUpdateConfig(widget.id, { boardId: newBoardId })`
        // qui sauvegarderait cette configuration dans votre base de données via votre API.
        
        // Rafraîchir immédiatement avec le nouvel ID
        loadCards(newBoardId); 
    };
    
    // Afficher le nom du tableau sélectionné
    const selectedBoardName = boards.find(b => b.id === boardId)?.name || 'No Board Selected';
    
    if (showSettings) {
        // 🛠️ Vue Configuration
        return (
            <div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg'>
                <div className='flex justify-between items-center mb-4'>
                    <h3 className='font-semibold text-lg'>Widget Settings</h3>
                    <button onClick={() => setShowSettings(false)} className='text-gray-500 hover:text-gray-900'>
                        <X className='w-5 h-5' />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700">Select Trello Board</label>
                    <select
                        value={boardId}
                        onChange={handleSelectBoard}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">-- Choose a board --</option>
                        {boards.map(board => (
                            <option key={board.id} value={board.id}>{board.name}</option>
                        ))}
                    </select>
                </div>

                <div className='mt-6 text-center'>
                    <button 
                        onClick={() => setShowSettings(false)} 
                        className='bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg'
                    >
                        Save & Close
                    </button>
                </div>
            </div>
        );
    }
    
    // 📊 Vue Standard
    return (
        <div className='p-6 rounded-xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out'>
            {/* Header */}
            <div className='flex items-start justify-between mb-4'>
                <div className='flex items-center gap-3'>
                    <div className='w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-[#0079BF]'>
                        <HardHat className='w-4 h-4' />
                    </div>
                    <div>
                        <h3 className='font-semibold text-gray-900'>{widget.title}</h3>
                        <p className='text-xs text-gray-500 truncate'>Board: {selectedBoardName}</p>
                    </div>
                </div>
                <div className='flex items-center gap-1'>
                    <button
                        onClick={() => loadCards(boardId)}
                        className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
                        disabled={isLoading || !boardId}
                    >
                        {isLoading ? (
                            <RefreshCw className='w-4 h-4 text-gray-600 animate-spin' />
                        ) : (
                            <RefreshCw className='w-4 h-4 text-gray-600 group-hover:text-gray-900' />
                        )}
                    </button>
                    <button 
                        onClick={() => setShowSettings(true)}
                        className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors group'
                    >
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
                {!boardId && !isLoading && (
                    <p className='text-sm text-yellow-600 p-2 bg-yellow-50 rounded-lg'>
                        Please select a board using the settings button (⚙️).
                    </p>
                )}
                {isLoading && boardId && <p className='text-sm text-gray-500'>Loading cards...</p>}
                {error && <p className='text-sm text-red-500'>{error}</p>}
                
                {!isLoading && !error && cards.length === 0 && boardId && (
                    <p className='text-sm text-gray-500'>No recent cards found in this board.</p>
                )}

                {!isLoading && !error && cards.length > 0 && cards.map(card => (
                    <CardItem key={card.id} card={card} />
                ))}
            </div>
        </div>
    );
}