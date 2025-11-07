import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/servicesApi';

const WidgetsContext = createContext(null);

export function WidgetsProvider({ children }) {
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWidgets = async () => {
    try {
      setLoading(true);
      const res = await servicesApi.getUserWidgets();
      setWidgets(res.data || []);
    } catch (error) {
      console.error('Failed to load user widgets', error);
      toast.error('Impossible de charger les widgets');
      setWidgets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWidgets();
    const onAuthChanged = () => {
      // reload widgets when auth state changes (login / logout)
      loadWidgets();
    };
    window.addEventListener('auth:changed', onAuthChanged);
    return () => window.removeEventListener('auth:changed', onAuthChanged);
  }, []);

  const addWidget = async (payload) => {
    try {
      // Ensure refreshRate is set with a default if not provided
      const widgetPayload = {
        ...payload,
        refreshRate: payload.refreshRate || 600, // Default 10 minutes if not specified
      };
      const res = await servicesApi.createUserWidget(widgetPayload);
      const created = res.data;
      setWidgets((prev) => [...prev, created]);
      toast.success('Widget ajouté');
      return created;
    } catch (error) {
      console.error('Failed to create widget', error);
      toast.error('Impossible d\u2019ajouter le widget');
      throw error;
    }
  };

  const updateWidget = async (id, payload) => {
    try {
      const res = await servicesApi.updateUserWidget(id, payload);
      const updated = res.data;
      setWidgets((prev) => prev.map((w) => (w.id === id ? updated : w)));
      toast.success('Widget mis à jour');
      return updated;
    } catch (error) {
      console.error('Failed to update widget', error);
      toast.error('Impossible de mettre à jour le widget');
      throw error;
    }
  };

  const removeWidget = async (id) => {
    try {
      await servicesApi.deleteUserWidget(id);
      setWidgets((prev) => prev.filter((w) => w.id !== id));
      toast.success('Widget supprimé');
    } catch (error) {
      console.error('Failed to delete widget', error);
      toast.error('Impossible de supprimer le widget');
      throw error;
    }
  };

  return (
    <WidgetsContext.Provider
      value={{ widgets, loading, loadWidgets, addWidget, updateWidget, removeWidget }}
    >
      {children}
    </WidgetsContext.Provider>
  );
}

export function useWidgets() {
  const ctx = useContext(WidgetsContext);
  if (!ctx) throw new Error('useWidgets must be used within WidgetsProvider');
  return ctx;
}

export default WidgetsContext;
