import { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import type { CreateSourceDto } from '../api/sources.api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSourceDto) => Promise<void>;
}

export function SourceFormModal({ isOpen, onClose, onSubmit }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateSourceDto>({
    nom: '',
    url: '',
    type: 'html',
    actif: true,
    rateLimitMs: 3000,
    selectors: { container: '', title: '', description: '', link: '', date: '' },
    pagination: { max_pages: 5, next_selector: 'a.next' },
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose(); // Ferme la modale si succès
      setFormData({ // Reset le formulaire
        nom: '', url: '', type: 'html', actif: true, rateLimitMs: 3000,
        selectors: { container: '', title: '', description: '', link: '', date: '' },
        pagination: { max_pages: 5, next_selector: 'a.next' },
      });
    } catch (err) {
      alert("Erreur lors de l'ajout de la source");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
        
        {/* En-tête */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/10">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Ajouter une source de collecte</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-6">
          {/* Section 1 : Général */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">Informations générales</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Nom de la source *</label>
                <input required type="text" value={formData.nom} onChange={e => setFormData({ ...formData, nom: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: BAD" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">URL *</label>
                <input required type="url" value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Type de scraper</label>
                <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-800 dark:text-white">
                  <option value="html">HTML (Statique)</option>
                  <option value="puppeteer">Puppeteer (Dynamique/JS)</option>
                  <option value="api">API (JSON)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Délai entre requêtes (ms)</label>
                <input type="number" value={formData.rateLimitMs} onChange={e => setFormData({ ...formData, rateLimitMs: Number(e.target.value) })} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-800 dark:text-white" />
              </div>
            </div>
          </div>

          {/* Section 2 : Sélecteurs (si HTML ou Puppeteer) */}
          {formData.type !== 'api' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">Sélecteurs CSS</h3>
              <p className="text-xs text-slate-500 mb-2">Indiquez les balises HTML pour que le scraper trouve les opportunités.</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Conteneur principal (container)</label>
                  <input type="text" value={formData.selectors.container} onChange={e => setFormData({ ...formData, selectors: { ...formData.selectors, container: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: article, .tender-item, tr" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Titre</label>
                  <input type="text" value={formData.selectors.title} onChange={e => setFormData({ ...formData, selectors: { ...formData.selectors, title: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: h2, h3, .title" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Description</label>
                  <input type="text" value={formData.selectors.description} onChange={e => setFormData({ ...formData, selectors: { ...formData.selectors, description: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: p, .description" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Lien (URL)</label>
                  <input type="text" value={formData.selectors.link} onChange={e => setFormData({ ...formData, selectors: { ...formData.selectors, link: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: a" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Date limite</label>
                  <input type="text" value={formData.selectors.date} onChange={e => setFormData({ ...formData, selectors: { ...formData.selectors, date: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: .date, time, td:last-child" />
                </div>
              </div>
            </div>
          )}

          {/* Section 3 : Pagination */}
          {formData.type !== 'api' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">Pagination</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Nombre max de pages</label>
                  <input type="number" value={formData.pagination.max_pages} onChange={e => setFormData({ ...formData, pagination: { ...formData.pagination, max_pages: Number(e.target.value) } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-white/70 mb-1">Sélecteur "Page Suivante"</label>
                  <input type="text" value={formData.pagination.next_selector} onChange={e => setFormData({ ...formData, pagination: { ...formData.pagination, next_selector: e.target.value } })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-800 dark:text-white" placeholder="Ex: a.next, a[rel='next']" />
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-white/70 dark:hover:bg-white/5">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {loading ? 'Enregistrement...' : 'Enregistrer la source'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}