import { useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { useToast } from '@/shared/components/Toast';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useSources } from '../hooks/useSources';
import { SourcesTable } from '../components/SourcesTable';
import { SourceFormModal } from '../components/SourceFormModal'; // 👈 Import de la modale
import type { AdminSource, CreateSourceDto } from '../api/sources.api'; // 👈 Import du DTO

type PendingAction = { type: "delete"; source: AdminSource } | null;

export default function AdminSourcesPage() {
  const toast = useToast();
  // 👈 On ajoute `create` dans la destructuration du hook
  const { items, meta, loading, error, refetch, toggleActif, remove, create } = useSources();

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // 👈 Nouvel état pour gérer l'ouverture de la modale
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleToggle = async (source: AdminSource) => {
    try {
      await toggleActif(source.id, !source.actif);
      toast.success(`La source "${source.nom}" est maintenant ${source.actif ? 'inactive' : 'active'}.`);
    } catch (e) {
      toast.error("Erreur lors du changement de statut.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingAction) return;
    setActionLoading(true);
    try {
      await remove(pendingAction.source.id);
      toast.success(`La source "${pendingAction.source.nom}" a été supprimée.`);
      setPendingAction(null);
    } catch (e) {
      toast.error("Une erreur est survenue lors de la suppression.");
    } finally {
      setActionLoading(false);
    }
  };

  // 👈 Fonction pour créer une nouvelle source
  const handleCreate = async (data: CreateSourceDto) => {
    try {
      await create(data);
      toast.success("Nouvelle source ajoutée avec succès !");
    } catch (e) {
      toast.error("Erreur lors de l'ajout de la source.");
      throw e; // On relance l'erreur pour que la modale ne se ferme pas
    }
  };

  return (
    <div className="space-y-5">
      {/* EN-TÊTE */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-primary dark:text-white">
            Sources de Collecte (Émetteurs)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-white/50">
            {meta?.total ?? items.length} source(s) configurée(s) pour le scraping
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          {/* 👈 Action d'ouverture de la modale */}
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-accent dark:text-primary-dark"
          >
            <Plus size={16} /> Nouvelle source
          </button>
        </div>
      </header>

      {/* ERREUR */}
      {error && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 py-8 text-center dark:border-red-500/20 dark:bg-red-500/10">
          <AlertCircle size={22} className="text-red-500" />
          <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
          <button onClick={() => refetch()} className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
            Réessayer
          </button>
        </div>
      )}

      {/* TABLEAU */}
      {!error && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
          <SourcesTable
            items={items}
            loading={loading}
            onToggle={handleToggle}
            onDelete={(source) => setPendingAction({ type: "delete", source })}
          />
        </div>
      )}

      {/* DIALOGUE DE CONFIRMATION (Suppression) */}
      {pendingAction && (
        <ConfirmDialog
          open
          title="Supprimer cette source ?"
          description={`La source "${pendingAction.source.nom}" sera définitivement retirée du système de collecte.`}
          confirmLabel="Supprimer"
          variant="danger"
          isLoading={actionLoading}
          loadingLabel="Suppression..."
          onConfirm={handleConfirmDelete}
          onClose={() => setPendingAction(null)}
        />
      )}

      {/* 👈 MODALE D'AJOUT */}
      <SourceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}