import { api } from '@/shared/services/api';

export const brouillonService = {
  async genererDocument(candidatureId: string, typeDocument: string = 'plan_affaires') {
    const response = await api.post(`/brouillons/${candidatureId}/ia/generer`, {
      type_document: typeDocument,
    });
    return response.data;
  },
};