import { CloudSun, RefreshCw, Settings, X, Calendar, Thermometer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import axiosClient from '../../api/axiosClient';

export default function WeatherForecastWidget({ widget, instance, onDelete, onRefresh, onSettings }) {
  const [forecast, setForecast] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const isMountedRef = useRef(true);

  const fetchForecast = async (manual = false) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const city = instance?.config?.city || 'Cotonou';
      const days = instance?.config?.days || 5;

      const { data } = await axiosClient.get('/weather/forecast', {
        params: { city, days },
      });

      if (isMountedRef.current) {
        setForecast(data);
        onRefresh?.(instance?.id);
      }
    } catch (err) {
      if (isMountedRef.current) setError('Impossible de charger les prévisions météo');
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    fetchForecast();
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!widget?.refreshRate) return;
    const interval = setInterval(() => fetchForecast(), widget.refreshRate * 1000);
    return () => clearInterval(interval);
  }, [widget?.refreshRate]);

  // Fonction utilitaire pour couleur selon température
  const getTempColor = (temp) => {
    if (temp <= 10) return 'bg-blue-200 text-blue-800';
    if (temp <= 20) return 'bg-yellow-200 text-yellow-800';
    if (temp <= 30) return 'bg-orange-200 text-orange-800';
    return 'bg-red-200 text-red-800';
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-blue-200 shadow-lg transition hover:shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-sky-500">
            <CloudSun className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{widget?.displayName ?? 'Prévisions météo'}</h3>
            <p className="text-xs text-gray-500">{widget?.description ?? 'Les prochains jours'}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => fetchForecast(true)}
            disabled={isLoading}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group disabled:opacity-50"
            title="Actualiser maintenant"
          >
            <RefreshCw className={`w-4 h-4 text-gray-600 group-hover:text-gray-900 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group"
            onClick={() => onSettings?.(instance?.id)}
            title="Paramètres"
          >
            <Settings className="w-4 h-4 text-gray-600 group-hover:text-gray-900" />
          </button>
          <button
            onClick={() => onDelete?.(instance?.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors group"
            title="Supprimer"
          >
            <X className="w-4 h-4 text-red-600 group-hover:text-red-700" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div>
        {error && <div className="text-sm text-red-500 mb-3 p-2 bg-red-50 rounded-lg">{error}</div>}

        {forecast.length > 0 ? (
          <>
            <p className="text-center text-sm text-gray-500 mb-2">{forecast[0].city}</p>
            <div className="flex overflow-x-auto gap-4 py-2 scrollbar-thin scrollbar-thumb-sky-300 scrollbar-track-gray-100">
              {forecast.map((day, index) => (
                <div
                  key={index}
                  className="min-w-[120px] p-4 rounded-2xl border border-blue-100 shadow-md flex flex-col items-center text-center hover:shadow-lg transition"
                >
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                    <Calendar className="w-3 h-3" /> {day.date}
                  </p>
                  <img src={day.icon} alt="icon" className="w-12 h-12 mb-2" />
                  <div className={`px-2 py-1 rounded-full mb-1 ${getTempColor(day.tempMax)}`}>
                    <p className="text-sm font-semibold">
                      {day.tempMin}° / {day.tempMax}°
                    </p>
                  </div>
                  <p className="text-xs text-gray-600 capitalize">{day.description}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          !error && (
            <div className="text-sm text-gray-500 flex items-center gap-2 justify-center">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Chargement des prévisions...
            </div>
          )
        )}
      </div>
    </div>
  );
}
