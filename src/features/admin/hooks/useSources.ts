import { useState, useEffect, useCallback } from 'react';
import { sourcesApi, type AdminSource, type CreateSourceDto } from '../api/sources.api';

export function useSources() {
  const [items, setItems] = useState<AdminSource[]>([]);
  const [meta, setMeta] = useState<{ total: number; page: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSources = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const data = await sourcesApi.list(page);
      setItems(data.items);
      setMeta({ total: data.meta.total, page: data.meta.page, totalPages: data.meta.totalPages });
      setError(null);
    } catch (err) {
      setError('Impossible de charger les sources.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const toggleActif = async (id: string, actif: boolean) => {
    // Mise à jour optimiste
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, actif } : s)));
    try {
      await sourcesApi.toggleActif(id, actif);
    } catch (err) {
      // Rollback
      setItems((prev) => prev.map((s) => (s.id === id ? { ...s, actif: !actif } : s)));
      throw err;
    }
  };

  const remove = async (id: string) => {
    await sourcesApi.delete(id);
    setItems((prev) => prev.filter((s) => s.id !== id));
  };

  const create = async (data: CreateSourceDto) => {
    const newSource = await sourcesApi.create(data);
    setItems((prev) => [newSource, ...prev]); // Ajoute en haut de la liste
    return newSource;
  };

  return { items, meta, loading, error, refetch: fetchSources, toggleActif, remove , create};
}