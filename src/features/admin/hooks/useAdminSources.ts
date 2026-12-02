import { useState, useEffect } from 'react';
import { sourcesService, type SourceScraping } from '../services/sources.service';

export function useAdminSources() {
  const [sources, setSources] = useState<SourceScraping[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const data = await sourcesService.list();
      setSources(data.items);
      setError(null);
    } catch (err: any) {
      setError("Impossible de charger les sources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const toggleActif = async (id: string, currentStatus: boolean) => {
    try {
      // Mise à jour optimiste pour l'UI
      setSources(prev => prev.map(s => s.id === id ? { ...s, actif: !currentStatus } : s));
      await sourcesService.toggleActif(id, !currentStatus);
    } catch (e) {
      // En cas d'erreur, on annule le changement
      setSources(prev => prev.map(s => s.id === id ? { ...s, actif: currentStatus } : s));
      alert('Erreur lors de la modification');
    }
  };

  return { sources, loading, error, toggleActif, refetch: fetchSources };
}
