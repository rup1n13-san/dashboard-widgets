// src/components/widgets/addWidgetModal.jsx
import { useState } from 'react';
import { getTrelloConnectUrl } from '../../api/trello.api'; // Importez la nouvelle fonction

const AddWidgetModal = ({ isOpen, onClose, services, onAddWidget }) => {
    const [selectedService, setSelectedService] = useState('');
    const [selectedWidgetType, setSelectedWidgetType] = useState('');
    const [step, setStep] = useState(1);
    
    // Simuler un statut de connexion global (A AJUSTER SELON VOTRE VRAI STORE)
    const isTrelloConnected = services.find(s => s.id === 'trello')?.isConnected || localStorage.getItem('trello_token_saved') === 'true';

    // filter connected services (inclut trello si isConnected est true)
    const connectedServices = services.filter(s => s.isConnected || s.id === 'trello'); 

    // widgets disponibles par service (les IDs correspondent aux noms dans votre base de données)
    const widgetTypes = {
        trello: [
            // IDs correspondent aux noms des widgets dans la base de données (boards, cards)
            { id: 'boards', name: 'Mes tableaux Trello', icon: '📋' }, 
            { id: 'cards', name: 'Cartes récentes', icon: '🗂️' }, 
        ],
        // ... (autres services)
    };

    const handleServiceChange = (e) => {
        setSelectedService(e.target.value);
        setSelectedWidgetType('');
    };

    const handleNext = () => {
        if (selectedService) {
            const service = connectedServices.find(s => s.id === selectedService);
            
            // 🌟 LOGIQUE CLÉ : Si Trello n'est pas connecté, rediriger pour l'authentification
            if (selectedService === 'trello' && !isTrelloConnected) {
                const trelloConnectUrl = getTrelloConnectUrl();
                window.location.href = trelloConnectUrl;
                handleClose(); 
                return;
            }
            
            // Passer à l'étape 2 pour les services connectés
            setStep(2);
        }
    };

    const handleBack = () => {
        setStep(1);
        setSelectedWidgetType('');
    };

    const handleAddWidget = () => {
        if (selectedService && selectedWidgetType) {
            const service = connectedServices.find(s => s.id === selectedService);
            const widgetType = widgetTypes[selectedService].find(w => w.id === selectedWidgetType);

            const newWidget = {
                id: Date.now().toString(),
                serviceId: service.id,
                serviceName: service.displayName || service.name,
                serviceIcon: service.icon,
                serviceColor: service.color,
                title: widgetType.name,
                subtitle: 'Loading data...',
                mainContent: '...',
                type: selectedWidgetType, // 'boards' ou 'cards'
                isLoading: true
            };

            onAddWidget(newWidget);
            handleClose();
        }
    };

    const handleClose = () => {
        setStep(1);
        setSelectedService('');
        setSelectedWidgetType('');
        onClose();
    };

    if (!isOpen) return null;

    const currentService = connectedServices.find(s => s.id === selectedService);
    const requiresConnection = selectedService === 'trello' && !isTrelloConnected;


    return (
        <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={handleClose}
        >
            <div
                className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header (Inchangé) */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">Add Widget</h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    {step === 1 ? (
                        // 1 selectionner le service
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select Service
                                </label>
                                <select
                                value={selectedService}
                                onChange={handleServiceChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-gray-900"
                                >
                                    <option value="">Choose a service...</option>
                                    {connectedServices.map(service => (
                                        <option key={service.id} value={service.id}>
                                            {service.displayName || service.name}
                                            {service.id === 'trello' && !isTrelloConnected && " (Connect required)"}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Bouton Next / Connect */}
                            <button
                                onClick={handleNext}
                                disabled={!selectedService}
                                className="w-full bg-purple-600 cursor-pointer hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition-colors"
                            >
                                {requiresConnection ? 'Connect to Trello' : 'Next'}
                            </button>
                        </div>
                    ) : (
                        // 2 selectionner le type de widget (Inchangé)
                        <div className="space-y-4">
                            <button
                                onClick={handleBack}
                                className="flex items-center cursor-pointer gap-2 text-gray-600 hover:text-gray-900 mb-4"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Back
                            </button>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                Select Widget Type
                                </label>
                                <div className="grid grid-cols-1 gap-3">
                                {widgetTypes[selectedService]?.map(widgetType => (
                                    <button
                                    key={widgetType.id}
                                    onClick={() => setSelectedWidgetType(widgetType.id)}
                                    className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${
                                        selectedWidgetType === widgetType.id
                                        ? 'border-primary bg-purple-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                    >
                                    <span className="text-2xl">{widgetType.icon}</span>
                                    <span className="font-medium text-gray-900">{widgetType.name}</span>
                                    </button>
                                ))}
                                </div>
                            </div>

                            <button
                                onClick={handleAddWidget}
                                disabled={!selectedWidgetType}
                                className="w-full bg-purple-600 cursor-pointer hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition-colors"
                            >
                                Add Widget
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddWidgetModal;