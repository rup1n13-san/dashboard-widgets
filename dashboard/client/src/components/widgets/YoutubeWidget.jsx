// src/components/widgets/YoutubeWidget.jsx
import React, { useEffect, useState } from 'react';
import { getYoutubeAuthUrl, getYoutubeStats, getYoutubeVideos } from '/src/api/youtubeApi';

const YoutubeWidget = () => {
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetchYoutubeData();
  }, []);

  const fetchYoutubeData = async () => {
    try {
      const statsData = await getYoutubeStats();
      const videosData = await getYoutubeVideos();
      setStats(statsData);
      setVideos(videosData);
      setConnected(true);
    } catch (err) {
      setConnected(false);
    }
  };

  const handleConnect = async () => {
    const authUrl = await getYoutubeAuthUrl();
    window.location.href = authUrl;
  };

  if (!connected) {
    return (
      <div className="p-6 rounded-2xl bg-red-50 shadow-md text-center">
        <h3 className="text-lg font-bold mb-2">YouTube</h3>
        <p className="text-gray-600 mb-4">Connecte ton compte YouTube pour voir tes statistiques.</p>
        <button
          onClick={handleConnect}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          Connecter à YouTube
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-2xl bg-white shadow-md">
      <h3 className="text-lg font-bold mb-4">Statistiques YouTube</h3>

      {stats && (
        <div className="mb-4">
          <p className="text-gray-800 font-semibold">Chaîne : {stats.channelName}</p>
          <p>Abonnés : {stats.subscriberCount}</p>
          <p>Vues totales : {stats.viewCount}</p>
          <p>Vidéos : {stats.videoCount}</p>
        </div>
      )}

      <h4 className="text-md font-semibold mb-2">Dernières vidéos :</h4>
      <div className="grid grid-cols-2 gap-3">
        {videos.map((video) => (
          <div key={video.id} className="rounded-lg overflow-hidden shadow-sm border">
            <img src={video.thumbnail} alt={video.title} className="w-full h-28 object-cover" />
            <p className="p-2 text-sm font-medium">{video.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default YoutubeWidget;
