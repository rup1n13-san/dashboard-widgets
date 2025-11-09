import axios from 'axios';

// Créer une instance axios avec la configuration de base
const axiosClient = axios.create({
	baseURL: 'http://localhost:8080', // L'URL de notre backend NestJS
	headers: {
		'Content-Type': 'application/json'
	}
});

// Intercepteur pour ajouter le token d'authentification si nécessaire
axiosClient.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Intercepteur pour gérer les réponses et les erreurs
axiosClient.interceptors.response.use(
	(response) => response,
	(error) => {
		// Si on reçoit une erreur 401, le token est invalide ou expiré
		if (error.response && error.response.status === 401) {
			localStorage.removeItem('token');
			// Ne pas rediriger ici, laisser le contexte d'authentification gérer cela
			return Promise.reject(error);
		}
		// Gérer les autres erreurs
		if (error.response) {
			switch (error.response.status) {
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
