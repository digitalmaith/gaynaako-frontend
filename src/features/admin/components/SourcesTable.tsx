import { Globe, Activity, CheckCircle2, XCircle, Trash2, Loader2 } from 'lucide-react';
import type { AdminSource } from '../api/sources.api';

interface Props {
  items: AdminSource[];
  loading: boolean;
  onToggle: (source: AdminSource) => void;
  onDelete: (source: AdminSource) => void;
}

export function SourcesTable({ items, loading, onToggle, onDelete }: Props) {
  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500">
        <Loader2 className="mx-auto mb-2 animate-spin" /> Chargement des sources...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500">
        Aucune source de collecte configurée.
      </div>
    );
  }

  return (
    <table className="w-full text-left text-sm text-slate-600 dark:text-white/60">
      <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-white/5 dark:text-white/40">
        <tr>
          <th className="px-6 py-4 font-medium">Source</th>
          <th className="px-6 py-4 font-medium">Type</th>
          <th className="px-6 py-4 font-medium">Statut</th>
          <th className="px-6 py-4 font-medium">Dernier Scan</th>
          <th className="px-6 py-4 font-medium text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
        {items.map((source) => (
          <tr key={source.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20">
                  <Globe size={20} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-white">{source.nom}</p>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-slate-400 hover:text-indigo-500 hover:underline">
                    {source.url.length > 40 ? `${source.url.substring(0, 40)}...` : source.url}
                  </a>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-white/70">
                {source.type}
              </span>
            </td>
            <td className="px-6 py-4">
              {source.actif ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-green-600">
                  <CheckCircle2 size={14} /> Actif
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                  <XCircle size={14} /> Inactif
                </span>
              )}
            </td>
            <td className="px-6 py-4 text-xs">
              {source.dernierScan ? new Date(source.dernierScan).toLocaleDateString('fr-FR') : <span className="italic text-slate-400">Jamais</span>}
            </td>
            <td className="px-6 py-4 text-right">
              <div className="flex items-center justify-end gap-1">
                <button 
                  onClick={() => onToggle(source)}
                  className={`rounded-lg p-2 transition-colors ${source.actif ? 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10' : 'text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10'}`}
                  title={source.actif ? "Désactiver" : "Activer"}
                >
                  <Activity size={16} />
                </button>
                <button 
                  onClick={() => onDelete(source)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10 transition-colors" 
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}