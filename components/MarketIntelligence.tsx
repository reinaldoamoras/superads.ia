
import React, { useState } from 'react';
import { analyzeCompetitor } from '../services/geminiService';
import { CompetitorAnalysis, AppView } from '../types';
import { Radar, Search, Loader2, Target, AlertTriangle, Lightbulb, TrendingUp, Calculator, DollarSign, Users, BarChart3, ArrowRight, Zap, ShieldCheck } from 'lucide-react';

const BENCHMARKS: Record<string, { cpl: number; convRate: number; label: string }> = {
  'VAREJO': { cpl: 1.50, convRate: 0.08, label: 'Varejo / Moda / Produtos' },
  'SERVICOS': { cpl: 12.00, convRate: 0.15, label: 'Serviços / Estética / Saúde' },
  'DELIVERY': { cpl: 3.50, convRate: 0.12, label: 'Delivery / Alimentação' },
  'IMOVEIS': { cpl: 25.00, convRate: 0.03, label: 'Imóveis / Carros (High Ticket)' },
  'INFOPRODUTO': { cpl: 5.00, convRate: 0.05, label: 'Cursos / Ebooks / Digital' },
};

interface MarketIntelligenceProps {
    onNavigate?: (view: AppView) => void;
    showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const MarketIntelligence: React.FC<MarketIntelligenceProps> = ({ onNavigate, showNotification }) => {
  const [activeTab, setActiveTab] = useState<'SPY' | 'CALCULATOR'>('CALCULATOR');
  const [competitor, setCompetitor] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CompetitorAnalysis | null>(null);
  const [calcNiche, setCalcNiche] = useState('VAREJO');
  const [ticketPrice, setTicketPrice] = useState<string>('150');
  const [monthlyBudget, setMonthlyBudget] = useState<number>(2000);

  const handleAnalyze = async () => {
    if (!competitor || !niche) return;
    setLoading(true);
    try {
      const result = await analyzeCompetitor(competitor, niche);
      setAnalysis(result);
      if (showNotification) showNotification('Análise competitiva concluída!', 'success');
    } catch (e) {
      if (showNotification) showNotification('Erro na análise.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const benchmark = BENCHMARKS[calcNiche];
  const dailyBudget = monthlyBudget / 30;
  const dailyLeads = Math.floor(dailyBudget / benchmark.cpl);
  const dailySales = Math.floor(dailyLeads * benchmark.convRate);
  const dailyRevenue = dailySales * parseFloat(ticketPrice || '0');
  const monthlyProfit = (dailyRevenue - dailyBudget) * 30;
  const roas = dailyBudget > 0 ? (dailyRevenue / dailyBudget).toFixed(1) : '0.0';

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <header className="flex justify-between items-start">
        <div>
            <h1 className="text-2xl font-bold text-white mb-2">Inteligência de Mercado</h1>
            <p className="text-slate-400 text-sm">Dados reais para vencer a concorrência.</p>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full flex items-center gap-2">
            <ShieldCheck size={14} className="text-green-400" />
            <span className="text-[10px] font-bold text-green-400 uppercase">Algoritmo Sniper Ativo</span>
        </div>
      </header>

      <div className="flex p-1 bg-slate-800 rounded-xl border border-slate-700 mb-4">
        <button onClick={() => setActiveTab('CALCULATOR')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'CALCULATOR' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Calculator size={16} /> Simulador de Lucro
        </button>
        <button onClick={() => setActiveTab('SPY')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'SPY' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Radar size={16} /> Espião de Concorrentes
        </button>
      </div>

      {activeTab === 'CALCULATOR' ? (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Calculator size={20} className="text-indigo-400" /> Parâmetros</h3>
                <div className="space-y-4">
                    <select value={calcNiche} onChange={(e) => setCalcNiche(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white outline-none">
                        {Object.entries(BENCHMARKS).map(([key, val]) => (<option key={key} value={key}>{val.label}</option>))}
                    </select>
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-slate-400">R$</span>
                        <input type="number" value={ticketPrice} onChange={(e) => setTicketPrice(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 pl-10 text-white" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs text-slate-500 font-bold uppercase">Investimento Mensal: R$ {monthlyBudget}</label>
                        <input type="range" min="500" max="50000" step="100" value={monthlyBudget} onChange={(e) => setMonthlyBudget(Number(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                    </div>
                </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><TrendingUp className="text-green-400" /> Projeção Sniper IA</h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 text-center">
                        <p className="text-xs text-slate-400 mb-1">ROI Esperado</p>
                        <p className="text-2xl font-bold text-white">{roas}x</p>
                    </div>
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 text-center">
                        <p className="text-xs text-slate-400 mb-1">Vendas/Mês</p>
                        <p className="text-2xl font-bold text-white">{dailySales * 30}</p>
                    </div>
                </div>
                <div className="bg-indigo-600 p-4 rounded-xl flex justify-between items-center">
                    <div className="text-white">
                        <p className="text-xs opacity-80">Lucro Estimado</p>
                        <p className="text-xl font-bold">R$ {monthlyProfit.toLocaleString('pt-BR')}</p>
                    </div>
                    <button onClick={() => { showNotification?.("Iniciando campanha baseada na simulação...", "info"); onNavigate?.(AppView.CREATE_CAMPAIGN); }} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-100 transition-all flex items-center gap-2">
                        Escalar Agora <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4">
                <input type="text" value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Seu Nicho..." className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white outline-none" />
                <div className="flex gap-2">
                    <input type="text" value={competitor} onChange={(e) => setCompetitor(e.target.value)} placeholder="URL ou Nome do Concorrente..." className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white outline-none" />
                    <button onClick={handleAnalyze} disabled={loading || !competitor} className="bg-indigo-600 text-white px-4 rounded-lg hover:bg-indigo-500 disabled:opacity-50">
                        {loading ? <Loader2 className="animate-spin" /> : <Search />}
                    </button>
                </div>
            </div>

            {analysis && (
                <div className="space-y-4 animate-fade-in">
                    <div className="bg-indigo-900/30 border border-indigo-500/50 p-5 rounded-xl">
                        <h3 className="text-indigo-300 text-xs font-bold uppercase mb-2 flex items-center gap-2"><Target size={14} /> Ângulo Vencedor</h3>
                        <p className="text-white text-lg font-bold leading-tight">"{analysis.suggestedAngle}"</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-800 p-5 rounded-xl border border-red-900/30">
                            <h3 className="text-red-400 font-bold text-sm mb-3 flex items-center gap-2"><AlertTriangle size={16} /> Onde eles falham</h3>
                            {analysis.weaknesses.map((w, i) => (<p key={i} className="text-xs text-slate-400 mb-1 flex items-center gap-2"><span className="w-1 h-1 bg-red-500 rounded-full"></span> {w}</p>))}
                        </div>
                        <div className="bg-slate-800 p-5 rounded-xl border border-green-900/30">
                            <h3 className="text-green-400 font-bold text-sm mb-3 flex items-center gap-2"><Zap size={16} /> Sua Oportunidade</h3>
                            {analysis.opportunities.map((o, i) => (<p key={i} className="text-xs text-slate-400 mb-1 flex items-center gap-2"><span className="w-1 h-1 bg-green-500 rounded-full"></span> {o}</p>))}
                        </div>
                    </div>
                    <button onClick={() => { showNotification?.("Utilizando insights competitivos na nova campanha.", "success"); onNavigate?.(AppView.CREATE_CAMPAIGN); }} className="w-full bg-white text-slate-950 font-bold py-4 rounded-xl hover:bg-slate-100 transition-all shadow-xl flex items-center justify-center gap-2">
                        <Zap size={18} className="fill-slate-950" /> Criar Campanha Baseada na Brecha
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
