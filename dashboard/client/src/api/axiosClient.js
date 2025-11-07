// src/api/axiosClient.js
import axios from 'axios';

// Créer une instance axios avec la configuration de base
const axiosClient = axios.create({
    baseURL: 'http://localhost:3000', // L'URL de notre backend NestJS
    headers: {
        'Content-Type': 'application/json'
    }
});

// Intercepteur pour ajouter le token d'authentification et l'userId
axiosClient.interceptors.request.use(
    (config) => {
        // 1. Ajouter le token JWT de l'utilisateur (pour votre authentification app)
        const token = localStorage.getItem('token'); 
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // 2. Ajouter l'userId aux requêtes GET ciblant Trello
        const userId = localStorage.getItem('userId'); 

        // Votre backend Trello utilise 'userId' comme Query Parameter pour getBoards/getCards
        if (userId && config.method === 'get' && config.url.startsWith('/trello')) {
             config.params = { 
                ...(config.params || {}), 
                userId: userId // Ajoute userId au paramètre de requête
            };
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour gérer les réponses et les erreurs (laissé inchangé)
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            switch (error.response.status) {
                case 401:
                    localStorage.removeItem('token');
                    localStorage.removeItem('userId'); 
                    break;
                case 403:
                    console.error('Accès interdit');
                    break;
                default:
                    console.error('Erreur API:', error.response.data);
            }
        }
        return Promise.reject(error);
    }
);

export default axiosClient;