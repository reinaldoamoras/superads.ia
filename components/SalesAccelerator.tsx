
import React, { useState, useEffect } from 'react';
import { Zap, Timer, TrendingUp, Users, RefreshCcw, MessageSquare, Gift, ArrowRight, Loader2, Sparkles, CheckCircle2, ChevronRight, Share2 } from 'lucide-react';
import { generateRecoveryScripts, generateSocialSellingHooks } from '../services/geminiService';
import { RecoveryScript, ReferralGoal, AppView } from '../types';

interface SalesAcceleratorProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

export const SalesAccelerator: React.FC<SalesAcceleratorProps> = ({ showNotification, onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'FSE' | 'RECOVERY' | 'REFERRAL'>('FSE');
  
  // FSE Dashboard Stats
  const traditionalCycle = 24; // days
  const fseCycle = 2; // days
  const revenueLift = 30; // %

  // Recovery State
  const [recoveryScripts, setRecoveryScripts] = useState<RecoveryScript[]>([]);
  const [productInfo, setProductInfo] = useState('');

  // Referral State
  const [referralGoal] = useState<ReferralGoal>({ target: 50, current: 12, reward: 'Upgrade para Plano Black' });

  // Social Selling Hooks
  const [hooks, setHooks] = useState<string[]>([]);

  useEffect(() => {
    if (activeTab === 'FSE') {
        loadHooks();
    }
  }, [activeTab]);

  const loadHooks = async () => {
      const h = await generateSocialSellingHooks("Geral", "SuperAds IA");
      setHooks(h);
  };

  const handleRecoverLeads = async () => {
      if (!productInfo) {
          showNotification?.("Informe o produto para gerar os scripts.", "info");
          return;
      }
      setLoading(true);
      const mockLeads = [
          { name: "Carlos Ferreira", phone: "5511999991111" },
          { name: "Ana Souza", phone: "5511888882222" }
      ];
      const scripts = await generateRecoveryScripts(mockLeads, productInfo);
      setRecoveryScripts(scripts);
      setLoading(false);
      showNotification?.("Scripts de alta conversão gerados!", "success");
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Zap className="text-yellow-400 fill-yellow-400" size={24} /> 
            Acelerador de Vendas
          </h1>
          <p className="text-slate-400 text-sm">Método Full Sales Experience (FSE)</p>
        </div>
        <div className="bg-indigo-600/20 px-3 py-1.5 rounded-full border border-indigo-500/30">
            <span className="text-indigo-400 text-xs font-bold">META 12 EM 1 ATIVA</span>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-800 rounded-xl border border-slate-700">
        <button 
          onClick={() => setActiveTab('FSE')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'FSE' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <Timer size={16} /> Ciclo Curto
        </button>
        <button 
          onClick={() => setActiveTab('RECOVERY')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'RECOVERY' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <RefreshCcw size={16} /> Recuperação IA
        </button>
        <button 
          onClick={() => setActiveTab('REFERRAL')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'REFERRAL' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <Users size={16} /> Indicação Viral
        </button>
      </div>

      {activeTab === 'FSE' && (
        <div className="space-y-6 animate-fade-in">
          {/* Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
               <div className="flex justify-between items-center mb-4">
                  <span className="text-slate-500 text-xs font-bold uppercase">Tráfego Tradicional</span>
                  <div className="h-2 w-2 rounded-full bg-red-500"></div>
               </div>
               <div className="space-y-4">
                  <div>
                    <p className="text-slate-400 text-xs">Ciclo de Venda</p>
                    <p className="text-2xl font-bold text-white">{traditionalCycle} dias</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Dependência de Follow-up</p>
                    <p className="text-sm font-medium text-red-400">ALTA (7+ contatos)</p>
                  </div>
               </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 p-6 rounded-2xl border border-indigo-500/50 shadow-xl shadow-indigo-500/10">
               <div className="flex justify-between items-center mb-4">
                  <span className="text-indigo-300 text-xs font-bold uppercase">Acelerador FSE</span>
                  <Zap className="text-yellow-400 fill-yellow-400" size={16} />
               </div>
               <div className="space-y-4">
                  <div>
                    <p className="text-indigo-200 text-xs">Ciclo de Venda</p>
                    <p className="text-2xl font-bold text-white">{fseCycle} dias <span className="text-green-400 text-sm">(-92%)</span></p>
                  </div>
                  <div>
                    <p className="text-indigo-200 text-xs">Aumento de Receita S/ Tráfego</p>
                    <p className="text-sm font-medium text-green-400">+{revenueLift}% Projetado</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Social Selling Hooks */}
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
             <h3 className="text-white font-bold mb-4 flex items-center gap-2">
               <Sparkles size={18} className="text-indigo-400" /> Ganchos de Venda Imediata
             </h3>
             <div className="space-y-3">
                {hooks.map((hook, i) => (
                   <div key={i} className="bg-slate-900 p-4 rounded-xl border border-slate-700 flex justify-between items-center group cursor-pointer hover:border-indigo-500 transition-all">
                      <p className="text-sm text-slate-300 italic">"{hook}"</p>
                      <ArrowRight size={16} className="text-slate-600 group-hover:text-indigo-400" />
                   </div>
                ))}
             </div>
          </div>
        </div>
      )}

      {activeTab === 'RECOVERY' && (
        <div className="space-y-6 animate-fade-in">
           <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Informações do Produto/Oferta</label>
              <textarea 
                value={productInfo}
                onChange={(e) => setProductInfo(e.target.value)}
                placeholder="Ex: Consultoria VIP com 50% de desconto apenas para ex-clientes..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none h-24 mb-4 resize-none"
              />
              <button 
                onClick={handleRecoverLeads}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg"
              >
                {loading ? <Loader2 className="animate-spin" /> : <RefreshCcw size={18} />}
                {loading ? 'IA Analisando Comportamento...' : 'Gerar Recuperação em Massa'}
              </button>
           </div>

           {recoveryScripts.length > 0 && (
             <div className="space-y-4">
                {recoveryScripts.map((rs, i) => (
                  <div key={i} className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-3">
                     <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-indigo-400">Lead: {rs.leadName}</span>
                        <button className="text-[10px] text-slate-500 hover:text-white flex items-center gap-1">
                          <MessageSquare size={12} /> Copiar para WhatsApp
                        </button>
                     </div>
                     <div className="bg-slate-900 p-4 rounded-lg text-sm text-slate-300 italic border-l-4 border-indigo-500">
                        "{rs.script}"
                     </div>
                     <p className="text-[10px] text-slate-500"><b>Estratégia FSE:</b> {rs.strategy}</p>
                  </div>
                ))}
             </div>
           )}
        </div>
      )}

      {activeTab === 'REFERRAL' && (
        <div className="space-y-6 animate-fade-in">
           {/* Referral Progress */}
           <div className="bg-gradient-to-r from-green-900/30 to-slate-900 p-6 rounded-2xl border border-green-500/30">
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-lg font-bold text-white mb-1">Motor de Indicação Viral</h3>
                   <p className="text-xs text-slate-400">Triplique seu faturamento sem gastar com anúncios.</p>
                </div>
                <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
                   <Users size={24} />
                </div>
              </div>

              <div className="space-y-2">
                 <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Meta: {referralGoal.target} indicações</span>
                    <span className="text-white font-bold">{referralGoal.current} / {referralGoal.target}</span>
                 </div>
                 <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${(referralGoal.current / referralGoal.target) * 100}%` }}></div>
                 </div>
                 <p className="text-xs text-green-400 font-medium">Recompensa Próxima: {referralGoal.reward}</p>
              </div>
           </div>

           {/* Invite Tools */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between group hover:border-indigo-500 transition-all">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-900 rounded-lg text-indigo-400"><Share2 size={18} /></div>
                    <span className="text-sm font-bold text-white">Link de Afiliado</span>
                 </div>
                 <ChevronRight size={16} className="text-slate-600" />
              </button>
              <button className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between group hover:border-indigo-500 transition-all">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-900 rounded-lg text-green-400"><Gift size={18} /></div>
                    <span className="text-sm font-bold text-white">Gerar Cupom VIP</span>
                 </div>
                 <ChevronRight size={16} className="text-slate-600" />
              </button>
           </div>

           {/* Viral Loop Insight */}
           <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 flex gap-4 items-start">
              <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-full">
                 <CheckCircle2 size={20} />
              </div>
              <div>
                 <h4 className="text-sm font-bold text-white">Estratégia de Alavancagem</h4>
                 <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                   Seus clientes atuais trazem leads com <b>70% mais chance de conversão</b>. 
                   Ao atingir 50 indicações, o SuperAds IA estima que seu custo de aquisição (CAC) cairá para próximo de zero.
                 </p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
