import { api } from '@/shared/services/api';

export interface SourceScraping {
  id: string;
  nom: string;
  url: string;
  type: 'html' | 'puppeteer' | 'api';
  actif: boolean;
  dernierScan: string | null;
  dernierStatut: string | null;
  nbOpportunites: number;
  dateCreation: string;
}

export interface ListSourcesResponse {
  items: SourceScraping[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const sourcesService = {
  async list(page = 1, limit = 20): Promise<ListSourcesResponse> {
    const res = await api.get(`/admin/sources?page=${page}&limit=${limit}`);
    return res.data;
  },

  async create(data: Partial<SourceScraping>) {
    const res = await api.post('/admin/sources', data);
    return res.data;
  },

  async toggleActif(id: string, actif: boolean) {
    const res = await api.patch(`/admin/sources/${id}`, { actif });
    return res.data;
  },

  async delete(id: string) {
    const res = await api.delete(`/admin/sources/${id}`);
    return res.data;
  }
};