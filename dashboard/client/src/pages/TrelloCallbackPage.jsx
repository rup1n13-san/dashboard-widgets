// src/pages/TrelloCallbackPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { saveTrelloToken } from '../api/trello.api';
import { Trello } from 'lucide-react'; 

const TrelloCallbackPage = () => {
    const navigate = useNavigate();
    
    const [status, setStatus] = useState('Processing Trello connection...');
    const [isSaving, setIsSaving] = useState(true);

    useEffect(() => {
        // 🚨 CORRECTION MAJEURE : Lecture du Fragment (Hash) # au lieu des Query Params ?
        // .substring(1) enlève le caractère '#' au début de la chaîne
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        
        // 1. Récupérer le token depuis le fragment (Ex: #token=...)
        const token = hashParams.get('token'); 

        // 2. Récupérer le userId depuis le localStorage, car Trello ne le renvoie pas dans l'URL.
        const userId = localStorage.getItem('userId');
        
        console.log('Trello Callback - Token (from Hash):', token ? 'Reçu' : 'Manquant');
        console.log('Trello Callback - UserId (from LocalStorage):', userId ? 'Reçu' : 'Manquant');

        if (token && userId) {
            // Si les deux sont présents, procéder à la sauvegarde.
            handleSaveToken(token, userId);
        } else {
            // Afficher l'erreur si un élément manque
            let errorMessage = '';
            if (!userId) {
                errorMessage = 'User ID manquant dans le stockage local. Veuillez vous reconnecter à l\'application principale.';
            } else {
                errorMessage = 'Token Trello manquant dans l\'URL de retour.';
            }
            
            setStatus(`Error: ${errorMessage}. Redirecting...`);
            setIsSaving(false);
            setTimeout(() => navigate('/'), 4000); 
        }
    }, [navigate]);

    const handleSaveToken = async (token, userId) => {
        try {
            // Envoi du token à votre backend NestJS
            // Le userId est déjà dans le localStorage, donc axiosClient sait qui l'envoie.
            await saveTrelloToken(token, userId);
            
            setStatus('Trello connecté avec succès ! Redirection vers le Dashboard...');
            setIsSaving(false);
            
            // Rediriger vers le tableau de bord
            setTimeout(() => navigate('/'), 2000); 

        } catch (error) {
            console.error('Error saving Trello token:', error);
            // Gérer les erreurs du serveur (400, 500)
            const serverMessage = error.response?.data?.message || 'Server error during save.';
            setStatus(`Connection error: ${serverMessage}`);
            setIsSaving(false);
            setTimeout(() => navigate('/'), 4000); 
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="p-8 bg-white rounded-xl shadow-xl text-center max-w-sm">
                <div className={`mb-4 ${isSaving ? 'animate-spin' : ''}`}>
                    <Trello className='w-10 h-10 mx-auto text-[#0079BF]' />
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900">Trello Connection</h2>
                <p className="text-gray-600">{status}</p>
                {!isSaving && status.includes('Error') && (
                    <p className='text-sm text-red-500 mt-3'>Veuillez réessayer depuis le tableau de bord.</p>
                )}
            </div>
        </div>
    );
};

export default TrelloCallbackPage;