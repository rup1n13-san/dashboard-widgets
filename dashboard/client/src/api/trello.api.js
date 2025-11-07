// src/api/trello.api.js
import axiosClient from './axiosClient';

/**
 * 🔗 Gère les requêtes à l'API Trello via le backend.
 */

// 1. Récupère la liste des tableaux Trello de l'utilisateur connecté
// L'userId sera automatiquement ajouté par l'intercepteur de axiosClient
export const fetchTrelloBoards = async () => {
    // Endpoint: GET /trello/boards?userId=...
    const { data } = await axiosClient.get('/trello/boards');
    return data;
};

// 2. Récupère les cartes d'un tableau spécifique
// L'userId sera automatiquement ajouté par l'intercepteur de axiosClient
export const fetchTrelloCards = async (boardId) => {
    // Endpoint: GET /trello/cards?userId=...&boardId=...
    const { data } = await axiosClient.get('/trello/cards', {
        params: { boardId }
    });
    return data;
};

// 3. Sauvegarde le token Trello après la redirection
export const saveTrelloToken = async (token, userId) => {
    // Endpoint: POST /trello/save-token
    const { data } = await axiosClient.post('/trello/save-token', { token, userId });
    return data;
};

// 4. Endpoint pour initier la connexion Trello
export const getTrelloConnectUrl = () => {
    // Utilise le baseURL de axios pour construire l'URL complète
    const baseUrl = axiosClient.defaults.baseURL;
    return `${baseUrl}/trello/connect`;
};