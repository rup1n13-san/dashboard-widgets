import {
  Cloud,
  RefreshCw,
  Settings,
  X,
  Thermometer,
  Droplets,
  Wind,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function WeatherWidget({
  widget,
  instance,
  onDelete,
  onRefresh,
  onSettings,
  onUpdateInstanceConfig, // fonction pour mettre à jour la config de l'instance
}) {
  const [weather, setWeather] = useState(null);
  const [cityInput, setCityInput] = useState(instance?.config?.city || "Cotonou");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const isMountedRef = useRef(true);

  const fetchWeather = async (manual = false) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const city = cityInput.trim();
      const { data } = await axiosClient.get(`/weather/current`, { params: { city } });

      if (isMountedRef.current) {
        setWeather(data);
        onRefresh?.(instance?.id);

        // Sauvegarder la ville choisie dans la config de l'instance
        onUpdateInstanceConfig?.({ city });
      }
    } catch (err) {
      if (isMountedRef.current) setError("Impossible de charger la météo");
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    fetchWeather();
    return () => { isMountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!widget?.refreshRate) return;

    const interval = setInterval(() => fetchWeather(), widget.refreshRate * 1000);
    return () => clearInterval(interval);
  }, [widget?.refreshRate]);

  const handleCityChange = (e) => setCityInput(e.target.value);
  const handleCitySubmit = () => fetchWeather(true);

  return (
    <div className="p-6 rounded-xl bg-white border border-blue-200 shadow-lg transition hover:shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold bg-blue-500">
            <Cloud className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {widget?.displayName ?? "Météo du jour"}
            </h3>
            <p className="text-xs text-gray-500">
              {widget?.description ?? "Conditions actuelles"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => fetchWeather(true)}
            disabled={isLoading}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group disabled:opacity-50"
            title="Actualiser maintenant"
          >
            <RefreshCw className={`w-4 h-4 text-gray-600 ${isLoading ? "animate-spin" : ""}`} />
          </button>
          <button
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors group"
            onClick={() => onSettings?.(instance?.id)}
            title="Paramètres"
          >
            <Settings className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => onDelete?.(instance?.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors group"
            title="Supprimer"
          >
            <X className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>

      {/* Input pour choisir la ville */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          value={cityInput}
          onChange={handleCityChange}
          placeholder="Entrez une ville"
          className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
        />
        <button
          onClick={handleCitySubmit}
          className="px-3 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition"
        >
          OK
        </button>
      </div>

      {/* Content */}
      <div>
        {error && (
          <div className="text-sm text-red-500 mb-3 p-2 bg-red-50 rounded-lg">{error}</div>
        )}

        {weather ? (
          <div className="flex flex-col items-center text-center space-y-3">
            <img src={weather.icon} alt="weather icon" className="w-16 h-16" />
            <h2 className="text-4xl font-bold text-gray-900">
              {weather.temperature}°
              <span className="text-xl text-gray-500">{weather.units || "C"}</span>
            </h2>
            <p className="text-gray-700 capitalize">{weather.description}</p>

            <div className="flex gap-5 mt-3 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Thermometer className="w-4 h-4 text-blue-500" />
                <span>{weather.feelsLike}° ressentis</span>
              </div>
              <div className="flex items-center gap-1">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span>{weather.humidity}% humidité</span>
              </div>
              <div className="flex items-center gap-1">
                <Wind className="w-4 h-4 text-sky-500" />
                <span>{weather.windSpeed} km/h</span>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">{weather.city}</p>
          </div>
        ) : (
          !error && (
            <div className="text-sm text-gray-500 flex items-center gap-2 justify-center">
              <RefreshCw className="w-4 h-4 animate-spin" /> Chargement...
            </div>
          )
        )}
      </div>
    </div>
  );
}
