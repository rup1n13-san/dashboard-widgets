// src/services/api.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// 🔹 Récupérer l’URL OAuth YouTube
export const getYoutubeAuthUrl = async () => {
  const res = await api.get('/youtube/auth/url');
  return res.data.url;
};

// 🔹 Récupérer les statistiques du compte YouTube connecté
export const getYoutubeStats = async () => {
  const res = await api.get('/youtube/stats');
  return res.data;
};

// 🔹 Récupérer les 5 dernières vidéos
export const getYoutubeVideos = async () => {
  const res = await api.get('/youtube/videos');
  return res.data;
};
