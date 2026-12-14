
// @ts-nocheck
import React, { useEffect, useState, useMemo } from 'react';
import { MetricsChart } from './MetricsChart';
import { TrendingUp, DollarSign, Users, MousePointer2, Sparkles, Calculator, Activity, Download, Circle, PlayCircle, PauseCircle, Check, Crown, AlertCircle, Wallet, Plus, AlertTriangle, Facebook, Chrome, Smartphone, Linkedin, X, QrCode, CreditCard, Lock, Loader2, Youtube, PieChart, Lightbulb, RefreshCw, GitBranch, MessageSquare, PlusCircle, Network } from 'lucide-react';
import { getGrowthInsight } from '../services/geminiService';
import { GeneratedCampaign, Platform, PlatformWallet, AppView } from '../types';

interface DashboardProps {
  campaigns?: GeneratedCampaign[];
  wallets?: PlatformWallet[];
  onTopUp?: (platform: Platform, amount: number) => void;
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ campaigns = [], wallets = [], onTopUp, showNotification, onNavigate }) => {
  const [insight, setInsight] = useState("Analisando dados para gerar sugestões...");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(Platform.META);
  const [topUpAmount, setTopUpAmount] = useState('500');

  // Cálculo de Integrações Conectadas para o Widget de Health
  const connectedCount = useMemo(() => {
      const saved = localStorage.getItem('superads_v26_configs');
      if (!saved) return 1; // Meta Ads default
      const configs = JSON.parse(saved);
      return configs.filter(c => c.status === 'CONNECTED').length;
  }, []);

  useEffect(() => {
    fetchInsight();
  }, []);

  const fetchInsight = async () => {
      setLoadingInsight(true);
      try {
        const tip = await getGrowthInsight();
        setInsight(tip);
      } catch (e) {
          setInsight("Foque em criativos de vídeo curto para aumentar o engajamento esta semana.");
      } finally {
          setLoadingInsight(false);
      }
  };

  const handleConfirmTopUp = () => {
    const amount = parseFloat(topUpAmount);
    if (isNaN(amount) || amount <= 0) return;
    onTopUp?.(selectedPlatform, amount);
    setIsTopUpModalOpen(false);
  };

  const totalSpent = campaigns.reduce((acc, c) => acc + (c.spent || 0), 0);
  const totalLeads = Math.floor(totalSpent / 8.8);

  return (
    <div className="space-y-6 pb-20 animate-fade-in relative px-4 mt-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">Seu marketing <span className="sb-gold">no celular</span></h1>
          <p className="text-slate-400 text-sm">Campanhas, conteúdo, clientes e resultado em um só lugar</p>
        </div>
        <button 
            onClick={fetchInsight}
            className="bg-indigo-600 px-6 py-3 rounded-2xl text-xs font-black text-white animate-pulse flex items-center gap-2 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/40 border border-indigo-400/50"
        >
          <Sparkles size={14} /> {loadingInsight ? 'Sincronizando...' : 'Insight IA'}
        </button>
      </header>

      <section className="sb-card p-6 md:p-8">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#e8c766]">Do vendedor ambulante à grande empresa</p>
        <h2 className="text-2xl md:text-4xl font-black text-white mt-2">Marketing completo na palma da mão, <span className="sb-gold">sem gestor de tráfego.</span></h2>
        <p className="text-slate-400 mt-2 max-w-3xl">Crie campanha, anúncio, post, vídeo e página de vendas com IA, receba no WhatsApp e acompanhe métricas — para qualquer negócio, do cachorro-quente na rua à empresa de milhões.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mt-5">
          {[
            ['Criar campanha', AppView.CREATE_CAMPAIGN],['Post e vídeo', AppView.SOCIAL_CONTENT],
            ['Página de vendas', AppView.LANDING_PAGE],['Clientes / WhatsApp', AppView.CRM],
            ['Conectar canais', AppView.INTEGRATIONS],['Métricas', AppView.OPTIMIZATION],
          ].map(([label, view]: any) => (
            <button key={label} onClick={() => onNavigate?.(view)} className="sb-cta font-extrabold py-3 px-3 rounded-xl text-sm">{label}</button>
          ))}
        </div>
      </section>
      {/* Grid de Principais Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Widget de Health Ecossistema */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between group cursor-pointer" onClick={() => onNavigate?.(AppView.INTEGRATIONS)}>
              <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <Network size={20} />
                  </div>
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Health Score</span>
              </div>
              <div>
                  <h3 className="text-2xl font-black text-white">{connectedCount}/23</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">APIs Sincronizadas</p>
              </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-green-500/20 text-green-400 rounded-xl">
                      <TrendingUp size={20} />
                  </div>
                  <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">ROAS Médio</span>
              </div>
              <div>
                  <h3 className="text-2xl font-black text-white">5.4x</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Desempenho Global</p>
              </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl">
                      <Users size={20} />
                  </div>
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Custo/Lead</span>
              </div>
              <div>
                  <h3 className="text-2xl font-black text-white">R$ 8,80</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Otimizado por IA</p>
              </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-pink-600/20 text-pink-400 rounded-xl">
                      <Activity size={20} />
                  </div>
                  <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest">Sales Velocity</span>
              </div>
              <div>
                  <h3 className="text-2xl font-black text-white">48h</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Ciclo de Fechamento</p>
              </div>
          </div>
      </div>

      <div className="bg-indigo-900/10 border border-indigo-500/20 p-6 rounded-3xl flex items-start gap-4 shadow-inner">
          <Lightbulb className="text-indigo-400 shrink-0 mt-1" size={24} />
          <p className="text-sm text-indigo-300 font-medium leading-relaxed italic">"{insight}"</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 p-8 rounded-[3rem] border border-slate-800 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Resultado das campanhas <span className="text-indigo-500">Live</span></h2>
                  <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-indigo-500 rounded-full"></div> Vendas</span>
                      <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Leads</span>
                  </div>
              </div>
              <MetricsChart />
          </div>

          <div className="space-y-6">
              <div className="bg-slate-900 p-8 rounded-[3rem] border border-slate-800 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <Wallet size={80} />
                  </div>
                  <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="flex items-center gap-2 text-slate-300 font-black text-xs uppercase tracking-widest">
                        <Wallet size={16} className="text-indigo-500" /> Carteira de Mídia
                    </div>
                    <button 
                        onClick={() => setIsTopUpModalOpen(true)}
                        className="p-3 bg-indigo-600 rounded-2xl text-white hover:bg-indigo-500 transition-all shadow-lg"
                    >
                        <Plus size={20} />
                    </button>
                  </div>
                  <div className="space-y-5 relative z-10">
                      {wallets.map(w => (
                          <div key={w.platform} className="flex justify-between items-center border-b border-slate-800 pb-3 last:border-0">
                              <div className="flex items-center gap-3">
                                  <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">{w.platform}</span>
                              </div>
                              <span className={`text-base font-black ${w.balance < 100 ? 'text-red-400' : 'text-white'}`}>R$ {w.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </div>
                      ))}
                  </div>
              </div>

              <div className="bg-indigo-600 p-8 rounded-[3rem] shadow-2xl shadow-indigo-900/40 group cursor-pointer overflow-hidden relative" onClick={() => onNavigate?.(AppView.CREATE_CAMPAIGN)}>
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-white/20 rounded-2xl"><PlusCircle className="text-white" size={24} /></div>
                      <h3 className="text-white font-black text-xl uppercase italic tracking-tighter">Criar campanha agora</h3>
                  </div>
                  <p className="text-white/70 text-xs leading-relaxed font-medium">Diga o que você vende e para quem. A IA monta anúncio, público, orçamento e chamada para o WhatsApp.</p>
              </div>
          </div>
      </div>

      {isTopUpModalOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative">
                  <button onClick={() => setIsTopUpModalOpen(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white"><X size={24} /></button>
                  <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                      <DollarSign className="text-green-500" /> Adicionar Saldo
                  </h2>
                  <div className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Selecione a Plataforma</label>
                          <select 
                            value={selectedPlatform} 
                            onChange={(e) => setSelectedPlatform(e.target.value as Platform)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white font-bold outline-none focus:border-indigo-600"
                          >
                              {wallets.map(w => <option key={w.platform} value={w.platform}>{w.platform}</option>)}
                          </select>
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Valor do Aporte (BRL)</label>
                          <div className="relative">
                              <span className="absolute left-4 top-4 text-slate-500 font-bold">R$</span>
                              <input 
                                type="number" 
                                value={topUpAmount}
                                onChange={(e) => setTopUpAmount(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 pl-12 text-white font-black text-xl outline-none focus:border-indigo-600"
                              />
                          </div>
                      </div>
                      <button 
                        onClick={handleConfirmTopUp}
                        className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3"
                      >
                          <Check size={20} /> Confirmar Recarga
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
