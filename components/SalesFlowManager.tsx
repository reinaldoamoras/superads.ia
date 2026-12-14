
import React, { useState, useEffect } from 'react';
import { Share2, Zap, MessageSquare, ArrowRight, Settings, ExternalLink, Bot, Check, Copy, Loader2, Play, MousePointer2, GitBranch, Cpu, Database, Save, X, HelpCircle, Smartphone, Send, User, RefreshCw } from 'lucide-react';
import { FlowStep, IntegrationKey } from '../types';

interface SalesFlowManagerProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: any) => void;
}

const INITIAL_FLOW: FlowStep[] = [
  { 
    id: '1', 
    type: 'HOOK', 
    title: '1. Fisgada Turbo', 
    description: 'Atenção imediata.', 
    aiScript: 'Oi! Vi que você se interessou pelo nosso acelerador. O mercado está mudando agora e você pode ser o próximo a escalar.', 
    connections: ['2'] 
  },
  { 
    id: '2', 
    type: 'QUALIFY', 
    title: '2. Sniper Qualify', 
    description: 'Filtragem de leads.', 
    aiScript: 'Para eu te ajudar melhor, você já investe em tráfego ou está começando do zero agora?', 
    connections: ['3'] 
  },
  { 
    id: '3', 
    type: 'OFFER', 
    title: '3. Oferta FSE', 
    description: 'Venda de experiência.', 
    aiScript: 'Entendi! O método FSE é perfeito para o seu caso. Imagine reduzir seu ciclo de 20 dias para apenas 48h.', 
    connections: ['4'] 
  },
  { 
    id: '4', 
    type: 'CLOSING', 
    title: '4. Fechamento Express', 
    description: 'Checkout direto.', 
    aiScript: 'Liberei uma condição única para você fechar agora: 30% de desconto + Bônus de IA. Posso gerar seu link?', 
    connections: ['5'] 
  },
  { 
    id: '5', 
    type: 'REFERRAL', 
    title: '5. Viral Loop', 
    description: 'Indicação Membro.', 
    aiScript: 'Parabéns pela compra! Sabia que se você indicar um amigo, sua próxima mensalidade sai de graça?', 
    connections: [] 
  },
];

export const SalesFlowManager: React.FC<SalesFlowManagerProps> = ({ showNotification, onNavigate }) => {
  const [steps, setSteps] = useState<FlowStep[]>(INITIAL_FLOW);
  const [selectedStep, setSelectedStep] = useState<FlowStep | null>(null);
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [chatHistory, setChatHistory] = useState<{sender: 'BOT' | 'USER', text: string}[]>([]);
  
  const [integrations, setIntegrations] = useState<IntegrationKey[]>([
      { provider: 'BOTCONVERSA', key: '', status: 'DISCONNECTED' },
      { provider: 'TYPEBOT', key: '', status: 'DISCONNECTED' },
      { provider: 'ZAPI', key: '', status: 'DISCONNECTED' },
  ]);

  const handleConnect = (provider: string) => {
      setIntegrations(prev => prev.map(i => i.provider === provider ? { ...i, status: 'CONNECTED', key: 'sk_live_xxxx' } : i));
      showNotification?.(`${provider} conectado com sucesso!`, 'success');
  };

  const handleExport = () => {
      setExporting(true);
      setTimeout(() => {
          setExporting(false);
          showNotification?.("Fluxo IA exportado para o BotConversa com sucesso!", 'success');
      }, 2500);
  };

  const handleSaveScript = (id: string, newScript: string) => {
      setSteps(prev => prev.map(s => s.id === id ? { ...s, aiScript: newScript } : s));
      setSelectedStep(null);
      showNotification?.("Roteiro da etapa atualizado.", "success");
  };

  const startSimulation = () => {
    setShowSimulator(true);
    setSimStep(0);
    setChatHistory([{ sender: 'BOT', text: steps[0].aiScript }]);
  };

  const nextSimStep = () => {
    if (simStep < steps.length - 1) {
        const nextIdx = simStep + 1;
        setChatHistory(prev => [...prev, 
            { sender: 'USER', text: 'Sim, tenho interesse!' },
            { sender: 'BOT', text: steps[nextIdx].aiScript }
        ]);
        setSimStep(nextIdx);
    } else {
        showNotification?.("Fim da simulação do fluxo!", "info");
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in relative">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GitBranch className="text-indigo-400" size={24} /> 
            Fluxo de Atendimento Perfeito
          </h1>
          <p className="text-slate-400 text-sm">Otimização FSE para Automação de WhatsApp</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={startSimulation}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl hover:bg-indigo-600 hover:text-white transition-all font-bold text-sm"
            >
                <Play size={16} /> Simular No Zap
            </button>
            <button 
                onClick={() => setIsConfiguring(true)}
                className="p-2.5 bg-slate-800 rounded-xl border border-slate-700 text-slate-400 hover:text-white transition-all"
            >
                <Settings size={20} />
            </button>
        </div>
      </header>

      {/* Visual Flowchart Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-x-auto min-h-[420px] flex items-center justify-start gap-12 custom-scrollbar">
          {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                  <div 
                    onClick={() => setSelectedStep(step)}
                    className={`relative shrink-0 w-64 p-5 rounded-2xl border-2 transition-all cursor-pointer group shadow-xl ${
                        selectedStep?.id === step.id 
                        ? 'bg-indigo-600 border-indigo-400 scale-105 z-10' 
                        : 'bg-slate-800 border-slate-700 hover:border-indigo-500/50'
                    }`}
                  >
                      <div className={`absolute -top-3 left-4 border px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tighter ${selectedStep?.id === step.id ? 'bg-white text-indigo-600 border-white' : 'bg-slate-900 text-indigo-400 border-slate-700'}`}>
                          {step.type}
                      </div>
                      <h3 className={`font-bold mb-1 ${selectedStep?.id === step.id ? 'text-white' : 'text-slate-200'}`}>
                          {step.title}
                      </h3>
                      <p className={`text-xs mb-3 ${selectedStep?.id === step.id ? 'text-indigo-100' : 'text-slate-500'}`}>
                          {step.description}
                      </p>
                      <div className={`p-3 rounded-lg text-[10px] italic leading-relaxed border ${
                          selectedStep?.id === step.id 
                          ? 'bg-indigo-700 border-indigo-500 text-white' 
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}>
                          "{step.aiScript.substring(0, 80)}..."
                      </div>
                      {index < steps.length - 1 && (
                          <div className="absolute -right-8 top-1/2 -translate-y-1/2 text-slate-700 group-hover:text-indigo-500 transition-colors animate-pulse">
                              <ArrowRight size={24} />
                          </div>
                      )}
                  </div>
              </React.Fragment>
          ))}
      </div>

      {/* Integration & Export Bar */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-slate-800 p-6 rounded-2xl border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-900/40">
                  <Bot className="text-white" size={24} />
              </div>
              <div>
                  <h3 className="text-white font-bold">Turbo Deployment</h3>
                  <p className="text-xs text-slate-400">Ative este fluxo instantaneamente em sua ferramenta.</p>
              </div>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
              <button onClick={handleExport} disabled={exporting} className="flex-1 md:flex-none bg-white text-slate-950 font-bold px-6 py-3 rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                  {exporting ? <Loader2 className="animate-spin" size={18} /> : <Share2 size={18} />}
                  {exporting ? 'Exportando...' : 'Exportar Fluxo IA'}
              </button>
              <button onClick={startSimulation} className="flex-1 md:flex-none bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-2">
                  <Play size={18} /> Testar Agora
              </button>
          </div>
      </div>

      {/* MODAL: Script Editor */}
      {selectedStep && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-8 shadow-2xl relative">
                  <button onClick={() => setSelectedStep(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"><X size={24} /></button>
                  <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-indigo-600/20 rounded-2xl text-indigo-400"><MessageSquare size={24} /></div>
                      <div>
                          <h2 className="text-xl font-bold text-white leading-tight">Roteiro: {selectedStep.title}</h2>
                          <p className="text-sm text-slate-400">{selectedStep.description}</p>
                      </div>
                  </div>
                  <div className="space-y-4">
                      <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
                          <div className="flex justify-between items-center mb-2">
                             <label className="text-[10px] font-bold text-slate-500 uppercase">Mensagem do Robô</label>
                             <button className="text-[10px] text-indigo-400 font-bold flex items-center gap-1 hover:text-indigo-300">
                                <RefreshCw size={10} /> Melhorar com IA
                             </button>
                          </div>
                          <textarea 
                            defaultValue={selectedStep.aiScript}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 h-40 resize-none font-medium leading-relaxed"
                            id="script-editor-area"
                          />
                      </div>
                      <button 
                        onClick={() => {
                            const val = (document.getElementById('script-editor-area') as HTMLTextAreaElement).value;
                            handleSaveScript(selectedStep.id, val);
                        }}
                        className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20"
                      >
                          <Save size={18} /> Salvar Alterações
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* MODAL: Integration Settings */}
      {isConfiguring && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-8 shadow-2xl relative">
                  <button onClick={() => setIsConfiguring(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"><X size={24} /></button>
                  <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2"><Database className="text-indigo-400" size={24} /> Conexões Externas</h2>
                  <p className="text-sm text-slate-400 mb-8">Conecte sua ferramenta de automação preferida.</p>
                  <div className="space-y-4">
                      {integrations.map((integration) => (
                          <div key={integration.provider} className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex flex-col gap-3 group">
                              <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-lg ${integration.status === 'CONNECTED' ? 'bg-indigo-600' : 'bg-slate-700'}`}><Zap size={16} /></div>
                                      <span className="text-white font-bold text-sm">{integration.provider}</span>
                                  </div>
                                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${integration.status === 'CONNECTED' ? 'bg-green-500/20 text-green-400 border-green-500/20' : 'bg-slate-700 text-slate-500 border-slate-600'}`}>
                                      {integration.status === 'CONNECTED' ? 'CONECTADO' : 'OFFLINE'}
                                  </div>
                              </div>
                              {integration.status === 'DISCONNECTED' && (
                                  <div className="flex gap-2">
                                      <input type="password" placeholder="API Key / Token" className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white outline-none focus:border-indigo-500" />
                                      <button onClick={() => handleConnect(integration.provider)} className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-indigo-500 transition-colors">Conectar</button>
                                  </div>
                              )}
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
