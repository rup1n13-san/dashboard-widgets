import axios from 'axios';

// Créer une instance axios avec la configuration de base
const axiosClient = axios.create({
	baseURL: 'http://localhost:3000', // L'URL de notre backend NestJS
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
		// Gérer les erreurs communes ici (401, 403, etc.)
		if (error.response) {
			switch (error.response.status) {
				case 401:
					// Gérer l'expiration du token
					localStorage.removeItem('token');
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
