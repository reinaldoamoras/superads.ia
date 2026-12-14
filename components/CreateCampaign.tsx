
import React, { useState } from 'react';
import { generateCampaignStrategy, generateAIImage } from '../services/geminiService';
import { CampaignObjective, GeneratedCampaign, Platform, AppView, AdCreative } from '../types';
import { Wand2, Target, Loader2, Check, Banknote, PartyPopper, Store, Briefcase, Building2, ShoppingBag, Utensils, Stethoscope, Megaphone, ArrowLeft, UploadCloud, FileVideo, X, Plus, Sparkles, BrainCircuit, ImageIcon, RefreshCw } from 'lucide-react';
import { AdPreview } from './AdPreview';

interface CreateCampaignProps {
  onAddCampaign: (campaign: GeneratedCampaign) => void;
  onFinish: () => void;
  campaignCount: number;
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

const INDUSTRIES = [
  { id: 'RETAIL', label: 'Varejo / Loja', icon: <Store size={24} /> },
  { id: 'CREATOR', label: 'Influencer / Creator', icon: <Megaphone size={24} /> },
  { id: 'SERVICE', label: 'Serviços Pro', icon: <Briefcase size={24} /> },
  { id: 'DIGITAL', label: 'SaaS / Digital', icon: <BrainCircuit size={24} /> },
];

export const CreateCampaign: React.FC<CreateCampaignProps> = ({ onAddCampaign, onFinish, campaignCount, showNotification, onNavigate }) => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [industry, setIndustry] = useState<any>(null);
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [strategy, setStrategy] = useState<any>(null);
  const [generatedVisuals, setGeneratedVisuals] = useState<Record<number, string>>({});
  const [visualLoading, setVisualLoading] = useState<Record<number, boolean>>({});

  const handleGenerate = async () => {
    if (!productName || !description) return;
    setLoading(true);
    try {
      showNotification?.("IA Sniper consultando tendências de mercado...", "info");
      const result = await generateCampaignStrategy(productName, description, CampaignObjective.SALES);
      setStrategy(result);
      setStep(2);
    } catch (e: any) {
      console.error("Erro ao gerar estratégia:", e);
      showNotification?.(e?.message || "Erro ao gerar conteúdo. Tente novamente em instantes.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVisual = async (idx: number, visualPrompt: string) => {
    setVisualLoading(prev => ({ ...prev, [idx]: true }));
    try {
      const imageUrl = await generateAIImage(visualPrompt);
      if (imageUrl) {
        setGeneratedVisuals(prev => ({ ...prev, [idx]: imageUrl }));
      }
    } catch (e) {
      showNotification?.("Erro ao gerar visual IA.", "error");
    } finally {
      setVisualLoading(prev => ({ ...prev, [idx]: false }));
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in max-w-4xl mx-auto">
      {step === 0 ? (
        <div className="space-y-8 mt-10">
            <h1 className="text-4xl font-black text-white tracking-tighter italic">CRIADOR <span className="text-indigo-500">SNIPER</span></h1>
            <div className="grid grid-cols-2 gap-6">
                {INDUSTRIES.map(ind => (
                    <button key={ind.id} onClick={() => { setIndustry(ind); setStep(1); }} className="p-8 bg-slate-900 border border-slate-800 rounded-3xl hover:border-indigo-600 hover:scale-[1.02] transition-all flex flex-col items-center gap-4 group">
                        <div className="text-indigo-500 p-4 bg-indigo-950/30 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">{ind.icon}</div>
                        <span className="text-sm font-black text-white uppercase tracking-widest">{ind.label}</span>
                    </button>
                ))}
            </div>
        </div>
      ) : step === 1 ? (
        <div className="space-y-6">
            <button 
                onClick={() => setStep(0)} 
                className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest mb-4"
            >
                <ArrowLeft size={16} /> Voltar
            </button>
            
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-6">
                <div className="flex items-center gap-4">
                    <div className="p-4 bg-indigo-600 rounded-2xl text-white"><BrainCircuit size={28} /></div>
                    <div>
                        <h2 className="text-2xl font-black text-white">Brain IA v3.0</h2>
                        <p className="text-slate-400 text-xs">Defina seu produto e deixe a IA fazer a engenharia de criativos.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">O que você está vendendo?</label>
                        <input 
                            value={productName} onChange={e => setProductName(e.target.value)}
                            placeholder="Ex: Tênis Ultra Max Performance"
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-white font-bold outline-none focus:border-indigo-600"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Promessa do Produto (Copywriting)</label>
                        <textarea 
                            value={description} onChange={e => setDescription(e.target.value)}
                            placeholder="Descreva os benefícios reais. Ex: Conforto extremo para maratonas com tecnologia de amortecimento IA."
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-white outline-none focus:border-indigo-600 h-40 resize-none font-medium"
                        />
                    </div>

                    <button 
                        onClick={handleGenerate} 
                        disabled={loading || !productName} 
                        className="w-full bg-indigo-600 text-white font-black py-6 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-900/40 hover:bg-indigo-500 transition-all text-lg"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                        {loading ? 'Sincronizando Algoritmos...' : 'Gerar Criativos de Alta Conversão'}
                    </button>
                </div>
            </div>
        </div>
      ) : (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <button 
                    onClick={() => setStep(1)} 
                    className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest"
                >
                    <ArrowLeft size={16} /> Refinar Oferta
                </button>
                <div className="bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full flex items-center gap-2">
                    <Target className="text-green-500" size={14} />
                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Público Otimizado Ativo</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {strategy?.creatives?.map((c: AdCreative, i: number) => (
                    <div key={i} className="space-y-4">
                        <div className="flex justify-between items-center px-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Variação #{i+1} ({c.format})</span>
                            <button 
                                onClick={() => handleGenerateVisual(i, c.visualDescription)}
                                disabled={visualLoading[i]}
                                className="text-indigo-400 hover:text-white flex items-center gap-1.5 transition-colors disabled:opacity-50"
                            >
                                {visualLoading[i] ? <Loader2 className="animate-spin" size={14} /> : (generatedVisuals[i] ? <RefreshCw size={14} /> : <ImageIcon size={14} />)}
                                <span className="text-[10px] font-black uppercase tracking-widest">{generatedVisuals[i] ? 'Regenerar Visual' : 'Gerar Imagem IA'}</span>
                            </button>
                        </div>
                        <AdPreview 
                            creative={c} 
                            productName={productName} 
                            idx={i} 
                            customMediaUrl={generatedVisuals[i]} 
                            customMediaType={c.format === 'VIDEO' ? 'video' : 'image'} 
                        />
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 p-8 rounded-[3rem] border border-slate-800 shadow-2xl flex flex-col md:flex-row gap-6 items-center">
                <div className="flex-1">
                    <h3 className="text-white font-black text-xl mb-1">Pronto para a Escala Industrial?</h3>
                    <p className="text-slate-500 text-sm">A campanha será enviada para as redes conectadas e o CRM Sniper começará a monitorar cada lead.</p>
                </div>
                <button 
                    onClick={() => {
                        // Fix for: Argument of type '{ ... }' is not assignable to parameter of type 'GeneratedCampaign'.
                        // Missing properties: fee, totalCost. Added fee (5% of budget) and totalCost (budget + fee).
                        const budget = 5000;
                        const fee = budget * 0.05;
                        onAddCampaign({
                            id: 'cmp_' + Math.random().toString(36).substr(2, 9),
                            productName,
                            objective: CampaignObjective.SALES,
                            status: 'ACTIVE',
                            createdAt: new Date().toLocaleDateString(),
                            platforms: [Platform.META],
                            budget: budget,
                            fee: fee,
                            totalCost: budget + fee,
                            spent: 0,
                            clicks: 0,
                            audience: strategy?.audience || {},
                            creatives: strategy?.creatives || []
                        });
                        onFinish();
                    }}
                    className="w-full md:w-auto bg-green-600 text-white font-black py-6 px-12 rounded-3xl shadow-xl shadow-green-900/20 hover:bg-green-500 transition-all flex items-center justify-center gap-3 text-lg"
                >
                    <PartyPopper size={24} /> Lançar Campanha Sniper
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
