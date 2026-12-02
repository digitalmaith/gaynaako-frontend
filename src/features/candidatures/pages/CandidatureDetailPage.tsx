  import { useState, useEffect } from 'react';
  import { useParams, useNavigate } from 'react-router-dom';
  import {
    ArrowLeft, MapPin, Calendar, Building2, Send, Loader2,
    AlertCircle, FileText, ListChecks, Layers, Sparkles,
    CheckCircle2, Check, Upload, Clock, Save, Edit3, PenTool
  } from 'lucide-react';
  import { getStatusStyle } from '../candidatureStatus';
  import { useCandidature } from '../hooks/useCandidature';
  import { CandidatureChatBox } from '../components/CandidatureChatBox';
  import { MatchScoreRing } from '@/features/dashboard/components/MatchScoreRing';
  import { api } from '@/shared/services/api';

  const BRAND = {
    navy: '#1E2B7A',
    orange: '#E87722',
    navySoft: '#EEF0FA',
    orangeSoft: '#FDF0E6',
    green: '#10B981',
  };

  interface ChecklistItem {
    code: string;
    nom: string;
    description: string;
    obligatoire: boolean;
    generable_ia: boolean;
    statut: 'fourni' | 'manquant';
    document_utilisateur: any;
  }

  export default function CandidatureDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { candidature, loading, error, updateStatut } = useCandidature(id);
    
    const [submitting, setSubmitting] = useState(false);
    
    // ✨ États de l'Espace Brouillon
    const [isDraftStarted, setIsDraftStarted] = useState(false);
    const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
    const [loadingChecklist, setLoadingChecklist] = useState(false);
    
    const [editingDoc, setEditingDoc] = useState<string | null>(null);
    const [editContent, setEditContent] = useState<string>('');
    const [generatingDoc, setGeneratingDoc] = useState<string | null>(null);

    // Charger la liste des pièces exigées
    const loadChecklist = async () => {
      if (!candidature) return;
      try {
        setLoadingChecklist(true);
        const res = await api.get(`/brouillons/${candidature.id}/analyser`);
        setChecklist(res.data);
      } catch (e) {
        console.error('Erreur chargement checklist', e);
      } finally {
        setLoadingChecklist(false);
      }
    };

    // 🔒 Sécurité : si la candidature n'est plus un brouillon, on affiche l'espace de travail direct
    useEffect(() => {
      if (candidature && candidature.statut !== 'BROUILLON') {
        setIsDraftStarted(true);
        loadChecklist();
      }
    }, [candidature?.statut]); // On écoute uniquement le changement de statut

    const handleStartDraft = () => {
      setIsDraftStarted(true);
      loadChecklist();
    };

    const handleGenerer = async (codeDoc: string) => {
      if (!candidature) return;
      setGeneratingDoc(codeDoc);
      try {
        const res = await api.post(`/brouillons/${candidature.id}/ia/generer`, { 
          type_document: codeDoc 
        });
        setEditingDoc(codeDoc);
        setEditContent(res.data.contenu);
        await loadChecklist();
      } catch (err) {
        alert("Erreur de génération. Vérifiez que le moteur IA est lancé.");
      } finally {
        setGeneratingDoc(null);
      }
    };

      const handleSaveDoc = async (codeDoc: string) => {
      if (!candidature) return;
      try {
        await api.put(`/brouillons/${candidature.id}/document/${codeDoc}`, {
          contenu: editContent
        });
        setEditingDoc(null);
        setEditContent('');
        await loadChecklist(); // Rafraîchit pour voir la coche verte
      } catch (err) {
        alert("Erreur lors de l'enregistrement.");
      }
    };

    const handleSubmit = async () => {
      setSubmitting(true);
      try {
        await updateStatut('SOUMISE');
      } catch {
        alert('La soumission a échoué.');
      } finally {
        setSubmitting(false);
      }
    };

    if (loading) return <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-600" /></div>;
    if (error || !candidature || !candidature.opportunite) return <div className="p-8 text-center text-red-500">Candidature introuvable.</div>;

    const opp = candidature.opportunite;
    const style = getStatusStyle(candidature.statut);
    const Icon = style.icon;

    // Progression
    const statusOrder = ['BROUILLON', 'SOUMISE', 'EN_COURS', 'ACCEPTEE'];
    const currentIndex = statusOrder.indexOf(candidature.statut);
    const steps = [
      { label: 'Candidature créée', date: new Date(candidature.dateCreation).toLocaleDateString('fr-FR'), done: currentIndex >= 0 },
      { label: 'Documents vérifiés', date: '—', done: currentIndex >= 1 },
      { label: 'Candidature soumise', date: candidature.dateSoumission ? new Date(candidature.dateSoumission).toLocaleDateString('fr-FR') : '—', done: currentIndex >= 1 },
      { label: "En cours d'examen", date: '—', done: currentIndex >= 2 },
    ];
    const completedCount = steps.filter((s) => s.done).length;
    const progressPercent = steps.length > 1 ? ((completedCount - 1) / (steps.length - 1)) * 100 : 0;

    const scoreMatching = typeof candidature.scoreMatching === 'number' && Number.isFinite(candidature.scoreMatching) ? Math.round(candidature.scoreMatching * 100) : null;
    const docsObligatoires = checklist.filter(d => d.obligatoire);
    const docsObligatoiresFournis = docsObligatoires.filter(d => d.statut === 'fourni');
    const isDossierComplet = docsObligatoires.length === 0 || docsObligatoiresFournis.length === docsObligatoires.length;

    return (
      <>
        <button onClick={() => navigate('/app/candidatures')} className="group flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:text-white/50">
          <ArrowLeft size={15} /> Retour aux candidatures
        </button>

        {/* EN-TÊTE */}
        <div className="relative mt-4 overflow-hidden rounded-2xl p-5 text-white sm:p-6 lg:p-8" style={{ background: `linear-gradient(135deg, ${BRAND.navy} 0%, #2A3A8F 60%, ${BRAND.navy} 100%)` }}>
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl" style={{ background: `${BRAND.orange}44` }} />
          
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0 flex-1">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${style.badge}`}>
                <Icon size={12} strokeWidth={2.2} /> {style.label}
              </span>
              <h1 className="mt-3 break-words font-display text-xl font-semibold leading-tight sm:text-2xl lg:text-3xl">{opp.title}</h1>
              <div className="mt-3 flex flex-col gap-2 text-sm text-white/70 sm:flex-row sm:flex-wrap sm:gap-x-5">
                {opp.country && <span className="flex items-center gap-1.5"><MapPin size={14} style={{ color: BRAND.orange }} /> {opp.country}</span>}
                {opp.deadline && <span className="flex items-center gap-1.5"><Calendar size={14} style={{ color: BRAND.orange }} /> Échéance le {new Date(opp.deadline).toLocaleDateString('fr-FR')}</span>}
              </div>
              
              {/* Bouton soumettre */}
              {candidature.statut === 'BROUILLON' && isDraftStarted && (
                <button onClick={handleSubmit} disabled={submitting || !isDossierComplet} className="group mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50 sm:w-auto" style={{ background: BRAND.orange, boxShadow: `0 10px 25px -5px ${BRAND.orange}88` }}>
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {submitting ? 'Envoi en cours...' : 'Soumettre ma candidature'}
                </button>
              )}
            </div>
            {scoreMatching !== null && <div className="flex shrink-0 justify-center sm:justify-end"><MatchScoreRing score={scoreMatching} size={96} /></div>}
          </div>
        </div>

        {/* ✨ ESPACE BROUILLON ✨ */}
        {candidature.statut === 'BROUILLON' && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5 shadow-sm">
            
            {!isDraftStarted ? (
              // VUE INITIALE
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 mb-4">
                  <PenTool size={32} />
                </span>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Prêt à préparer votre dossier ?</h2>
                <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-white/60">
                  L'intelligence artificielle va analyser les exigences de cette opportunité et vous aider à générer les documents manquants.
                </p>
                <button 
                  onClick={handleStartDraft}
                  className="mt-6 flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700 transition"
                >
                  <Edit3 size={18} /> Créer mon brouillon
                </button>
              </div>
            ) : (
              // VUE ESPACE DE TRAVAIL
              <div className="animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20">
                      <Sparkles size={16} />
                    </span>
                    <div>
                      <h2 className="font-semibold text-slate-800 dark:text-white">Mon dossier de candidature</h2>
                      <p className="text-xs text-slate-500 dark:text-white/50">Accompagnement intelligent</p>
                    </div>
                  </div>
                  <div className={`text-xs font-semibold px-3 py-1 rounded-full ${isDossierComplet ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {docsObligatoiresFournis.length} / {docsObligatoires.length} pièces requises
                  </div>
                </div>

                {loadingChecklist ? (
                  <div className="flex justify-center py-6"><Loader2 className="animate-spin text-slate-400" /></div>
                ) : (
                  <div className="space-y-3">
                    {checklist.length === 0 ? (
                      <p className="text-center text-sm text-slate-500 py-4">Aucun document requis pour le moment.</p>
                    ) : (
                      checklist.map((doc) => (
                        <div key={doc.code} className="flex flex-col border border-slate-100 rounded-xl dark:border-white/5 overflow-hidden">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 bg-slate-50/50 dark:bg-white/5">
                            <div className="flex items-start gap-3">
                              {doc.statut === 'fourni' ? <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={20} /> : doc.obligatoire ? <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} /> : <Clock className="text-slate-400 shrink-0 mt-0.5" size={20} />}
                              <div>
                                <p className="font-medium text-sm text-slate-800 dark:text-white">{doc.nom} {doc.obligatoire && <span className="text-red-500">*</span>}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{doc.description}</p>
                              </div>
                            </div>
                            <div className="shrink-0 flex items-center justify-end gap-2">
                              {doc.statut === 'fourni' ? (
                                <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg border border-green-100">Prêt</span>
                              ) : doc.generable_ia ? (
                                <button onClick={() => handleGenerer(doc.code)} disabled={generatingDoc === doc.code} className="flex items-center gap-2 text-xs font-medium bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                                  {generatingDoc === doc.code ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                                  {generatingDoc === doc.code ? 'Génération...' : 'Générer avec l\'IA'}
                                </button>
                              ) : (
                                <button className="flex items-center gap-2 text-xs font-medium bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300 transition-colors">
                                  <Upload size={14} /> Uploader
                                </button>
                              )}
                            </div>
                          </div>
                          
                          {editingDoc === doc.code && (
                            <div className="p-4 border-t border-slate-100 dark:border-white/5 bg-white dark:bg-slate-900">
                              <textarea 
                                value={editContent} 
                                onChange={(e) => setEditContent(e.target.value)} 
                                className="w-full h-96 p-4 text-sm font-mono leading-relaxed border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-slate-800 dark:border-white/10 dark:text-white" 
                                placeholder="Rédigez ou modifiez votre document ici..." 
                              />                            <div className="mt-3 flex justify-end gap-2">
                                <button onClick={() => setEditingDoc(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                                <button onClick={() => handleSaveDoc(doc.code)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"><Save size={16} /> Enregistrer</button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PROGRESSION */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: BRAND.orangeSoft, color: BRAND.orange }}><Sparkles size={15} /></span>
              <h2 className="font-semibold text-slate-800 dark:text-white">Progression</h2>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-white/50">{completedCount} / {steps.length} étapes</span>
          </div>
          <div className="relative mt-6 hidden sm:block">
            <div className="absolute left-0 right-0 top-4 h-0.5 bg-slate-200 dark:bg-white/10" />
            <div className="absolute left-0 top-4 h-0.5 transition-all duration-500" style={{ width: `${progressPercent}%`, background: BRAND.green }} />
            <div className="relative grid grid-cols-4 gap-2">
              {steps.map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center">
                  <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all ${step.done ? 'border-transparent' : 'border-slate-300 bg-white dark:border-white/20 dark:bg-slate-900'}`} style={step.done ? { background: BRAND.green } : {}}>
                    {step.done ? <Check size={16} strokeWidth={3.5} className="text-white" /> : <span className="flex h-full w-full items-center justify-center text-[10px] font-bold text-slate-400 dark:text-white/40">{i + 1}</span>}
                  </div>
                  <p className={`mt-2 text-xs font-medium ${step.done ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-white/40'}`}>{step.label}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400 dark:text-white/40">{step.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CONTENU + PANNEAU IA */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <SectionCard icon={FileText} iconColor="#0EA5E9" iconBg="#E0F2FE" title="Description de l'opportunité">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-white/60">{opp.description ?? 'Aucune description disponible.'}</p>
            </SectionCard>
            <SectionCard icon={ListChecks} iconColor="#F59E0B" iconBg="#FEF3C7" title="Critères d'éligibilité">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-white/60">{opp.criteresEligibilite ?? 'Aucun critère spécifié.'}</p>
            </SectionCard>
            <SectionCard icon={Layers} iconColor="#10B981" iconBg="#D1FAE5" title="Détails">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <DetailItem label="Secteurs" value={opp.sectors ?? 'Non précisé'} />
                <DetailItem label="Type" value={opp.opportunityType ?? 'autre'} />
                <DetailItem label="Candidature créée" value={new Date(candidature.dateCreation).toLocaleDateString('fr-FR')} />
              </div>
            </SectionCard>
          </div>
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <CandidatureChatBox context={{ candidatureId: candidature.id, opportuniteId: opp.id }} placeholder="Posez votre question" />
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500 dark:border-white/10 dark:text-white/50">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: BRAND.orange }} />
              <span>Astuce : demandez à l'IA de <strong>résumer les critères</strong> en 3 points clés.</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  function SectionCard({ icon: Icon, iconColor, iconBg, title, children }: { icon: React.ElementType; iconColor: string; iconBg: string; title: string; children: React.ReactNode }) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: iconBg, color: iconColor }}><Icon size={15} /></span>
          <h2 className="font-semibold text-slate-800 dark:text-white">{title}</h2>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    );
  }

  function DetailItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
      <div>
        <p className="text-xs text-slate-400 dark:text-white/40">{label}</p>
        <p className={`mt-0.5 text-sm font-semibold ${highlight ? 'text-slate-800 dark:text-white' : 'text-slate-700 dark:text-white/80'}`}>{value}</p>
      </div>
    );
  }