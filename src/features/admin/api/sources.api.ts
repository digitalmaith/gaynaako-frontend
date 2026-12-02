import { api } from '@/shared/services/api';

export type SourceType = 'html' | 'puppeteer' | 'api';

export interface AdminSource {
  id: string;
  nom: string;
  url: string;
  type: SourceType;
  actif: boolean;
  dernierScan: string | null;
  dernierStatut: string | null;
  dernierMessage: string | null;
  nbOpportunites: number;
  dateCreation: string;
}

export interface ListSourcesResponse {
  items: AdminSource[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateSourceDto {
  nom: string;
  url: string;
  type: 'html' | 'puppeteer' | 'api';
  actif: boolean;
  selectors: {
    container: string;
    title: string;
    description: string;
    link: string;
    date: string;
  };
  pagination: {
    max_pages: number;
    next_selector: string;
  };
  rateLimitMs: number;
}

export const sourcesApi = {
  async list(page = 1, limit = 20): Promise<ListSourcesResponse> {
    const res = await api.get(`/admin/sources?page=${page}&limit=${limit}`);
    return res.data;
  },
  
  async toggleActif(id: string, actif: boolean): Promise<AdminSource> {
    const res = await api.patch(`/admin/sources/${id}`, { actif });
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/admin/sources/${id}`);
  },

  async create(data: CreateSourceDto): Promise<AdminSource> {
    const res = await api.post('/admin/sources', data);
    return res.data;
  },
};