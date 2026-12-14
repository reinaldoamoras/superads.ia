
// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import { Platform, AppView, IntegrationProvider } from '../types';
import { 
  Facebook, Chrome, Smartphone, Network, 
  Linkedin, Database, Settings2, Key, X, 
  Check, Loader2, Sparkles, AlertCircle, HelpCircle, BookOpen, ChevronRight, Bot, Zap, Globe, Server, CreditCard, ShoppingBag, Layers, ExternalLink, Code, MessageCircle, BarChart, Activity, Cpu, LifeBuoy, Search, Phone, Instagram, Send, Eye, ShieldCheck, Trophy, Terminal, TerminalSquare, Link, Unlink, CheckCircle2, Copy, Lock
} from 'lucide-react';

interface IntegrationsProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

interface IntegrationConfig {
    id: IntegrationProvider;
    label: string;
    category: 'TRAFFIC' | 'SALES' | 'ECOMMERCE' | 'AUTOMATION' | 'ANALYTICS' | 'SUPPORT' | 'SDK' | 'CREATIVE';
    icon: React.ReactNode;
    status: 'CONNECTED' | 'DISCONNECTED';
    pixelId?: string;
    accessToken?: string;
}

export const Integrations: React.FC<IntegrationsProps> = ({ showNotification, onNavigate }) => {
  const [configs, setConfigs] = useState<IntegrationConfig[]>(() => {
    const saved = localStorage.getItem('superads_v26_full_configs');
    if (saved) return JSON.parse(saved);
    return [
      // TRAFFIC
      { id: 'META', label: 'Meta CAPI', category: 'TRAFFIC', icon: <Facebook size={24}/>, status: 'CONNECTED' },
      { id: 'GOOGLE', label: 'Google GCLID', category: 'TRAFFIC', icon: <Chrome size={24}/>, status: 'DISCONNECTED' },
      { id: 'TIKTOK', label: 'TikTok Events', category: 'TRAFFIC', icon: <Smartphone size={24}/>, status: 'DISCONNECTED' },
      
      // CREATIVE
      { id: 'ARCADS', label: 'Arcads AI', category: 'CREATIVE', icon: <Video size={24}/>, status: 'DISCONNECTED' },
      
      // SALES
      { id: 'KIWIFY', label: 'Kiwify API', category: 'SALES', icon: <CreditCard size={24}/>, status: 'CONNECTED' },
      { id: 'HOTMART', label: 'Hotmart Webhook', category: 'SALES', icon: <CreditCard size={24}/>, status: 'DISCONNECTED' },

      // AUTOMATION
      { id: 'MAKE', label: 'Make / Integromat', category: 'AUTOMATION', icon: <Layers size={24}/>, status: 'DISCONNECTED' },
      { id: 'ZAPIER', label: 'Zapier Webhooks', category: 'AUTOMATION', icon: <Zap size={24}/>, status: 'DISCONNECTED' },
      
      // NEW: SUPERADS SDK (API PRÓPRIA)
      { id: 'SUPERADS_API', label: 'SuperAds Public API', category: 'SDK', icon: <Code size={24}/>, status: 'CONNECTED' },
    ];
  });

  const [activeConfig, setActiveConfig] = useState<IntegrationConfig | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [internalApiKey, setInternalApiKey] = useState('sa_live_5592837466102994857321');
  const [showKey, setShowKey] = useState(false);

  const [webhookLogs, setWebhookLogs] = useState([
    { id: 1, event: 'purchase', provider: 'Kiwify', time: 'Agora', status: '200 OK', data: '{"amount": 197.00, "email": "test@user.com"}' },
    { id: 2, event: 'lead_inbound', provider: 'SuperAds API', time: '5 min atrás', status: '201 Created', data: '{"source": "External LP", "contact": "+55119..."}' }
  ]);

  const healthStats = useMemo(() => {
    const total = configs.length;
    const connected = configs.filter(c => c.status === 'CONNECTED').length;
    const score = Math.round((connected / total) * 100);
    return { connected, total, score };
  }, [configs]);

  const handleSaveConfig = () => {
    if (!activeConfig) return;
    setIsValidating(true);
    setTimeout(() => {
        setConfigs(prev => prev.map(c => c.id === activeConfig.id ? { ...c, status: 'CONNECTED' } : c));
        setIsValidating(false);
        setActiveConfig(null);
        showNotification?.(`Conexão com ${activeConfig.label} estabelecida!`, 'success');
    }, 1500);
  };

  const handleGenerateNewKey = () => {
    const newKey = 'sa_live_' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
    setInternalApiKey(newKey);
    showNotification?.("Nova chave de API gerada!", "success");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showNotification?.("Copiado para a área de transferência!", "success");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-32 animate-fade-in max-w-[1600px] mx-auto px-4 relative mt-10">
      
      {/* Sidebar: Status e API Própria */}
      <aside className="w-full lg:w-96 space-y-6 shrink-0">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><Cpu size={64}/></div>
              <h2 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-indigo-400" /> API de Entrada (SDK)
              </h2>
              
              <div className="space-y-4 mb-6">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Sua Chave Privada SuperAds</p>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center justify-between group">
                      <code className="text-xs text-indigo-400 font-mono truncate mr-2">
                        {showKey ? internalApiKey : '••••••••••••••••••••••••'}
                      </code>
                      <div className="flex gap-2">
                          <button onClick={() => setShowKey(!showKey)} className="text-slate-500 hover:text-white"><Eye size={14}/></button>
                          <button onClick={() => copyToClipboard(internalApiKey)} className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={14}/></button>
                      </div>
                  </div>
              </div>

              <div className="space-y-3">
                  <button onClick={handleGenerateNewKey} className="w-full bg-slate-800 text-slate-300 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all">
                      Revogar e Gerar Nova Chave
                  </button>
                  <p className="text-[9px] text-slate-500 italic mt-2">
                    Use esta chave em ferramentas como Make, Zapier ou Webhooks próprios para enviar dados diretamente para o SuperAds IA.
                  </p>
              </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl overflow-hidden h-[400px] flex flex-col">
              <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <TerminalSquare size={16} className="text-emerald-500" /> Fluxo de Dados (Real-time)
              </h3>
              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                  {webhookLogs.map(log => (
                      <div key={log.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl hover:border-indigo-500/30 transition-all">
                          <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{log.event}</span>
                              <span className="text-[9px] text-slate-500 font-mono">{log.time}</span>
                          </div>
                          <code className="text-[9px] text-slate-400 block truncate font-mono bg-black/30 p-2 rounded">
                              {log.data}
                          </code>
                      </div>
                  ))}
              </div>
          </div>
      </aside>

      {/* Main Grid: APIs */}
      <div className="flex-1 space-y-8">
        <header className="border-b border-slate-800 pb-10">
            <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-4">
                <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl">
                    <Network size={32} />
                </div>
                Ecossistema <span className="text-indigo-500">v25.3</span>
            </h1>
            <p className="text-slate-400 text-sm mt-3 font-medium italic">Receba leads de qualquer site e envie dados de vendas para qualquer plataforma.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {configs.map((item) => {
                const isConnected = item.status === 'CONNECTED';
                const isSDK = item.id === 'SUPERADS_API';
                return (
                    <div key={item.id} className={`p-8 rounded-[3rem] border-2 transition-all group flex flex-col justify-between h-[280px] ${isConnected ? 'bg-indigo-950/10 border-indigo-500/40 shadow-xl' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'}`}>
                        <div className="space-y-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 ${isConnected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
                                {item.icon}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-xl font-black text-white">{item.label}</h3>
                                    {isSDK && <div className="bg-indigo-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">Própria</div>}
                                </div>
                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{item.category}</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => setActiveConfig(item)}
                            className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isConnected ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg'}`}
                        >
                            {isSDK ? 'Gerenciar SDK & Docs' : (isConnected ? 'Configurações' : 'Conectar API')}
                        </button>
                    </div>
                );
            })}
        </div>
      </div>

      {activeConfig && (
          <div className="fixed inset-0 z-[999999] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-xl animate-fade-in">
              <div className="bg-slate-900 border-2 border-indigo-600 w-full max-w-xl rounded-[3rem] p-10 shadow-2xl relative overflow-y-auto max-h-[90vh]">
                  <button onClick={() => setActiveConfig(null)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-all hover:rotate-90"><X size={32} /></button>
                  <div className="flex items-center gap-4 mb-2">
                      <div className="p-3 bg-indigo-600 rounded-xl text-white">{activeConfig.icon}</div>
                      <h2 className="text-2xl font-black text-white">
                        {activeConfig.id === 'SUPERADS_API' ? 'Developer SDK v25.3' : `Configurar ${activeConfig.label}`}
                      </h2>
                  </div>

                  {activeConfig.id === 'SUPERADS_API' ? (
                      <div className="space-y-8 mt-8">
                         <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inbound Webhook URL</label>
                             <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
                                 <code className="text-xs text-emerald-400 font-mono">https://api.superads.ia/v25/webhook/in</code>
                                 <button onClick={() => copyToClipboard('https://api.superads.ia/v25/webhook/in')} className="text-slate-500 hover:text-white"><Copy size={16}/></button>
                             </div>
                             <p className="text-[9px] text-slate-500">Envie POST requests para esta URL para injetar novos leads automaticamente no seu ecossistema.</p>
                         </div>

                         <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700">
                             <h4 className="text-white font-bold text-sm mb-4 flex items-center gap-2"><Lock size={16} className="text-indigo-400"/> Header de Autenticação</h4>
                             <code className="text-[10px] text-slate-300 block bg-black/40 p-4 rounded-xl font-mono leading-relaxed">
                                X-SuperAds-Key: {internalApiKey.substring(0, 10)}...<br/>
                                Content-Type: application/json
                             </code>
                         </div>

                         <div className="flex items-center gap-3 bg-indigo-500/10 p-4 rounded-2xl border border-indigo-500/20">
                             <Info className="text-indigo-400 shrink-0" size={20} />
                             <p className="text-[10px] text-indigo-300 leading-normal">
                                Esta API permite "levar e trazer" dados. Você pode sincronizar conversões offline do seu CRM físico para o pixel do SuperAds IA automaticamente.
                             </p>
                         </div>

                         <button onClick={() => setActiveConfig(null)} className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl">Fechar Gerenciador SDK</button>
                      </div>
                  ) : activeConfig.id === 'ARCADS' ? (
                      <div className="space-y-8 mt-8">
                          <div className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-3xl flex items-start gap-4">
                              <div className="p-2 bg-indigo-600 rounded-lg text-white"><Sparkles size={18} /></div>
                              <div>
                                  <h4 className="text-white font-bold text-sm">Integração Arcads AI</h4>
                                  <p className="text-[10px] text-slate-400 leading-relaxed">
                                      Conecte sua conta Arcads para gerar vídeos com atores de marketing diretamente no SuperAds.
                                  </p>
                              </div>
                          </div>
                          <div className="space-y-3">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Arcads API Key</label>
                              <input 
                                type="password"
                                placeholder="Insira sua chave arc_live_..." 
                                className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 text-white font-mono outline-none focus:border-indigo-600" 
                              />
                          </div>
                          <div className="space-y-3">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Webhook Secret (Opcional)</label>
                              <input 
                                placeholder="Para notificações de renderização concluída..." 
                                className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 text-white font-mono text-xs outline-none focus:border-indigo-600" 
                              />
                          </div>
                          <button onClick={handleSaveConfig} disabled={isValidating} className="w-full bg-indigo-600 text-white font-black py-6 rounded-2xl shadow-xl flex items-center justify-center gap-3">
                              {isValidating ? <Loader2 className="animate-spin" /> : <Zap size={20} fill="currentColor" />}
                              {isValidating ? 'Validando Credenciais...' : 'Conectar Arcads Studio'}
                          </button>
                      </div>
                  ) : (
                      <div className="space-y-8 mt-8">
                          <div className="space-y-3">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Chave de API / ID de Pixel</label>
                              <input placeholder="Insira o identificador..." className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 text-white font-mono outline-none focus:border-indigo-600" />
                          </div>
                          <div className="space-y-3">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Token Secreto / Webhook URL</label>
                              <textarea placeholder="Insira as credenciais de segurança..." className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 text-white font-mono text-xs outline-none focus:border-indigo-600 h-32" />
                          </div>
                          <button onClick={handleSaveConfig} disabled={isValidating} className="w-full bg-indigo-600 text-white font-black py-6 rounded-2xl shadow-xl flex items-center justify-center gap-3">
                              {isValidating ? <Loader2 className="animate-spin" /> : <Zap size={20} fill="currentColor" />}
                              {isValidating ? 'Estabelecendo Handshake...' : 'Confirmar Integração'}
                          </button>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};
