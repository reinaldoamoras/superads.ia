
import React, { useState } from 'react';
import { MessageSquare, ShieldCheck, Zap, AlertOctagon, GitBranch, CheckCircle2, Loader2, Target, BrainCircuit, Activity, ChevronRight, UserCheck, Lightbulb } from 'lucide-react';
import { Lead, Platform, AppView } from '../types';
import { trainSniperAlgo } from '../services/geminiService';

interface CrmAutomationProps {
    showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
    onNavigate?: (view: AppView) => void;
}

const MOCK_LEADS: Lead[] = [
  { id: '1', name: 'Mariana Silva', email: 'mariana.s@gmail.com', phone: '5511999991234', status: 'NEW', lastMessageTime: '2 min atrás', score: 98, quality: 'HIGH', matchReason: 'Histórico de compras frequente em moda luxo.', platformOrigin: Platform.META },
  { id: '2', name: 'Carlos Oliveira', email: 'carlos.oliveira123@hotmail.com', phone: '5511988885678', status: 'NEW', lastMessageTime: 'Agora', score: 45, quality: 'MEDIUM', matchReason: 'Navegação recente em calçados, mas sem histórico de checkout.', platformOrigin: Platform.GOOGLE },
  { id: '3', name: 'Ricardo Santos', email: 'ricardo.s@outlook.com', phone: '5511977774444', status: 'NEW', lastMessageTime: '10 min atrás', score: 92, quality: 'HIGH', matchReason: 'Engajamento em anúncios de promoção progressiva.', platformOrigin: Platform.TIKTOK },
];

export const CrmAutomation: React.FC<CrmAutomationProps> = ({ showNotification, onNavigate }) => {
  const [sniperMode, setSniperMode] = useState(true);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [trainingId, setTrainingId] = useState<string | null>(null);
  const [lastInsight, setLastInsight] = useState<string | null>(null);

  const handleConvertLead = async (lead: Lead) => {
    setTrainingId(lead.id);
    showNotification?.(`IA processando DNA de venda de ${lead.name.split(' ')[0]}...`, 'info');
    
    try {
        const insight = await trainSniperAlgo(lead);
        setLastInsight(insight);
        
        setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'CONVERTED' } : l));
        showNotification?.(`Algoritmo Sniper atualizado com sucesso!`, 'success');
    } catch (e) {
        showNotification?.(`Erro ao treinar IA.`, 'error');
    } finally {
        setTrainingId(null);
    }
  };

  const visibleLeads = sniperMode ? leads.filter(l => l.quality !== 'SPAM' && l.status !== 'CONVERTED') : leads;

  return (
    <div className="space-y-6 pb-20 animate-fade-in max-w-6xl mx-auto px-4">
      <header className="flex justify-between items-center mt-6">
        <div>
            <h1 className="text-3xl font-black text-white tracking-tighter">CRM <span className="text-indigo-500 italic">SNIPER TARGET™</span></h1>
            <p className="text-slate-400 text-sm mt-1">Onde a IA aprende quem é seu cliente real.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-900/30 px-3 py-1.5 rounded-full border border-indigo-500/30">
            <Activity className="text-indigo-400 animate-pulse" size={14} />
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">DNA Sincronizado</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/30 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Target size={120} />
              </div>
              <div className="flex justify-between items-center mb-6 relative z-10">
                  <h2 className="text-xl font-black text-white flex items-center gap-3">
                      <ShieldCheck className="text-green-500" size={24} />
                      Filtro Sniper Ativo
                  </h2>
                  <div onClick={() => setSniperMode(!sniperMode)} className={`w-14 h-7 rounded-full p-1 cursor-pointer transition-all ${sniperMode ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                      <div className={`w-5 h-5 rounded-full bg-white shadow-xl transition-transform ${sniperMode ? 'translate-x-7' : 'translate-x-0'}`} />
                  </div>
              </div>
              <p className="text-sm text-indigo-200 leading-relaxed mb-8 relative z-10">
                  Otimização baseada em aprendizado profundo. Cada "Venda Concluída" recalibra seu público-alvo nas redes sociais para encontrar clones desses compradores.
              </p>
              <div className="flex gap-4 relative z-10">
                  <div className="bg-slate-950/50 px-5 py-3 rounded-2xl border border-slate-800 shadow-inner">
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Taxa de Match</p>
                      <p className="text-xl font-black text-white">92.4%</p>
                  </div>
                  <div className="bg-slate-950/50 px-5 py-3 rounded-2xl border border-slate-800 shadow-inner">
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Precisão CAPI</p>
                      <p className="text-xl font-black text-green-400">9.8/10</p>
                  </div>
              </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 flex flex-col justify-between gap-6 shadow-xl">
              <div className="space-y-4">
                  <h3 className="text-white font-black uppercase text-xs tracking-[0.2em] flex items-center gap-2">
                      <BrainCircuit className="text-pink-500" size={18} />
                      IA Training Insight
                  </h3>
                  <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800 italic relative">
                      <Lightbulb className="absolute top-2 right-2 text-indigo-500 opacity-30" size={20} />
                      <p className="text-sm text-slate-400 leading-relaxed">
                          {lastInsight || "Nenhuma venda recente processada. Treine a IA para obter insights técnicos de escala."}
                      </p>
                  </div>
              </div>
              <button onClick={() => onNavigate?.(AppView.BRAIN_CENTER)} className="text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-2">
                  Ver Relatório de DNA Completo <ChevronRight size={14} />
              </button>
          </div>
      </div>

      <div className="space-y-4">
          <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] ml-2">Fila de Atendimento Inteligente</h3>
          {visibleLeads.map((lead) => (
            <div key={lead.id} className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 flex flex-col md:flex-row gap-6 hover:border-indigo-500/50 transition-all group relative overflow-hidden shadow-lg">
              <div className="flex items-center gap-6 flex-1">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl relative shadow-2xl ${lead.quality === 'HIGH' ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                      {lead.name.charAt(0)}
                      {lead.quality === 'HIGH' && <UserCheck className="absolute -top-2 -right-2 text-green-400 bg-slate-900 rounded-full border-2 border-slate-800 p-0.5" size={20} />}
                  </div>
                  <div>
                      <div className="flex items-center gap-3">
                          <h3 className="text-lg font-black text-white">{lead.name}</h3>
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border tracking-widest ${lead.quality === 'HIGH' ? 'bg-indigo-950/50 text-indigo-400 border-indigo-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                              {lead.score}% MATCH
                          </span>
                      </div>
                      <p className="text-xs text-slate-500 font-bold mt-1">{lead.email} • {lead.platformOrigin}</p>
                  </div>
              </div>
              
              <div className="md:w-1/3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800 text-xs text-slate-400 italic flex items-start gap-3">
                  <GitBranch className="text-indigo-500 shrink-0 mt-1" size={16} />
                  "{lead.matchReason}"
              </div>

              <div className="flex gap-3 items-center">
                  <button 
                    onClick={() => handleConvertLead(lead)}
                    disabled={trainingId === lead.id}
                    className="flex-1 md:flex-none px-8 bg-green-600 hover:bg-green-500 text-white text-xs font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-green-900/20 active:scale-95 disabled:opacity-50"
                  >
                      {trainingId === lead.id ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                      {trainingId === lead.id ? 'Treinando IA...' : 'Venda Concluída'}
                  </button>
                  <button 
                    onClick={() => onNavigate?.(AppView.SALES_FLOW)}
                    className="p-4 bg-slate-800 text-slate-300 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-xl"
                  >
                      <MessageSquare size={20} />
                  </button>
              </div>
            </div>
          ))}
          
          {visibleLeads.length === 0 && (
              <div className="text-center py-24 bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-800">
                  <Activity className="text-slate-800 mx-auto mb-4" size={48} />
                  <p className="text-slate-500 text-sm font-black uppercase tracking-widest">Nenhum lead qualificado pendente</p>
              </div>
          )}
      </div>
    </div>
  );
};
