import { useState } from 'react';
import Layout from '../components/layout/layout';
import WidgetCard from '../components/widgets/WidgetCard';
import AddWidgetModal from '../components/widgets/addWidgetModal';
import { mockServices, mockWidgets } from '../data/mockData';

// Importations des widgets
import { GoogleSearchWidget } from '../components/widgets/GoogleSearchWidget';
// 🌟 NOUVEAUX IMPORTS TRELLO
import { TrelloBoardsWidget } from '../components/widgets/TrelloBoardsWidget';
import { TrelloCardsWidget } from '../components/widgets/TrelloCardsWidget';


const HomePage = () => {
    const [services] = useState(mockServices);
    const [widgets, setWidgets] = useState(mockWidgets);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleServiceClick = (service) => {
        console.log('Service clicked:', service);
    };

    const handleAddWidget = () => {
        setIsModalOpen(true);
    };

    const handleAddWidgetSubmit = (newWidget) => {
        setWidgets([...widgets, newWidget]);

        setTimeout(() => {
            setWidgets((prevWidgets) =>
                prevWidgets.map((w) =>
                    w.id === newWidget.id
                        ? {
                                ...w,
                                isLoading: false,
                                subtitle: 'Data loaded successfully',
                                mainContent: 'Sample data'
                          }
                        : w
                )
            );
        }, 2000);
    };

    const handleRefreshWidget = (widgetId) => {
        // Laisser les widgets spécifiques (Trello) gérer leur propre état de chargement/API
        setWidgets(widgets.map((w) => (w.id === widgetId ? { ...w, isLoading: true } : w)));

        // Simuler la fin du chargement pour les widgets génériques
        setTimeout(() => {
            setWidgets(widgets.map((w) => (w.id === widgetId ? { ...w, isLoading: false } : w)));
        }, 1000);
    };

    const handleSettingsWidget = (widgetId) => {
        console.log('Settings widget:', widgetId);
    };

    const handleDeleteWidget = (widgetId) => {
        if (window.confirm('Supprimer ce widget ?')) {
            setWidgets(widgets.filter((w) => w.id !== widgetId));
        }
    };

    const handleRemoveWidget = (widgetId) => {
        // Alias pour handleDeleteWidget
        handleDeleteWidget(widgetId);
    };

    const handleToggleTheme = () => {
        console.log('Toggle theme');
    };

    // --- 🌟 NOUVELLE LOGIQUE DE RENDU DES WIDGETS 🌟 ---
    const renderWidget = (widget) => {
        // Simuler une configuration pour le TrelloCardsWidget (dans une vraie app, elle viendrait de la DB)
        const widgetWithConfig = {
            ...widget,
            config: { 
                // Initialisez boardId à une valeur par défaut ou null
                boardId: widget.type === 'cards' && widget.id === 'example-trello-card-id' ? 'someBoardIdFromDB' : null 
            }
        };
        
        // Sélectionne le composant à afficher basé sur le type
        switch (widget.type) {
            case 'google-search':
                return <GoogleSearchWidget widget={widget} onRemove={handleRemoveWidget} />;
                
            case 'boards':
                return <TrelloBoardsWidget 
                            widget={widget} 
                            onRemove={handleDeleteWidget} 
                            onRefresh={handleRefreshWidget}
                        />;
                        
            case 'cards':
                return <TrelloCardsWidget 
                            widget={widgetWithConfig} 
                            onRemove={handleDeleteWidget} 
                            onRefresh={handleRefreshWidget}
                        />;
                        
            default:
                // Retourne le WidgetCard générique pour les types non spécifiés
                return (
                    <WidgetCard
                        key={widget.id}
                        widget={widget}
                        onRefresh={handleRefreshWidget}
                        onSettings={handleSettingsWidget}
                        onDelete={handleDeleteWidget}
                    />
                );
        }
    };
    // -------------------------------------------------

    // Pour l'exemple, le widget Google Search doit être inclus dans la liste `widgets` si vous voulez qu'il soit rendu dynamiquement.
    // Nous allons le supprimer ici et supposer qu'il est déjà dans mockWidgets s'il doit être là.
    const googleWidget = {
        id: 'google-search-1',
        service: 'Google Search',
        title: 'Web Search',
        color: '#4285F4'
    };


    return (
        <>
            <Layout
                services={services}
                onServiceClick={handleServiceClick}
                onAddWidget={handleAddWidget}
                onToggleTheme={handleToggleTheme}
            >
                {widgets.length > 0 ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {/* ⚠️ Nous rendons tous les widgets via renderWidget maintenant */}
                        {widgets.map((widget) => (
                            <div key={widget.id}>
                                {renderWidget(widget)}
                            </div>
                        ))}
                        {/* ⚠️ L'ancien rendu de GoogleSearchWidget est supprimé pour le rendre dynamique */}
                        {/* <GoogleSearchWidget widget={googleWidget} onRemove={handleRemoveWidget} /> */}
                    </div>
                ) : (
                    <div className='flex flex-col items-center justify-center py-20 text-center'>
                        <div className='text-6xl mb-4 opacity-50'>📊</div>
                        <h3 className='text-xl font-semibold text-gray-900 mb-2'>Aucun widget</h3>
                        <p className='text-gray-500 mb-6'>Ajoutez votre premier widget pour commencer</p>
                        <button
                            onClick={handleAddWidget}
                            className='flex items-center gap-2 bg-primary hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors'
                        >
                            <span className='text-lg'>+</span>
                            Ajouter un widget
                        </button>
                    </div>
                )}
            </Layout>

            <AddWidgetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                services={services}
                onAddWidget={handleAddWidgetSubmit}
            />
        </>
    );
};

export default HomePage;