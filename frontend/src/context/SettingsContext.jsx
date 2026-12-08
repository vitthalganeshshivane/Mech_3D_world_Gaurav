import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    businessName: 'Mech3D World',
    currency: 'INR',
    machineConfig: { buildPlateXMm: 180, buildPlateYMm: 180, maxZMm: null, unit: 'mm' },
  });
  const [settingsError, setSettingsError] = useState(null);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings/public');
      if (res.data?.data?.settings) {
        setSettings(res.data.data.settings);
        setSettingsError(null);
      }
    } catch (err) {
      setSettingsError(err?.response?.data?.message || 'Could not load website settings from server.');
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, settingsError, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
