// @ts-nocheck
import React, { useState } from 'react';
import { User, CreditCard, Bell, LogOut, ChevronRight, ShieldCheck, FileText, Youtube, Save, X, Building, Phone, Mail, Plus, Trash2, Check, Key, Wallet, Users, Globe, ExternalLink, Info, Copy, Server } from 'lucide-react';
import { AppView } from '../types';

interface SettingsProps {
  onLogout?: () => void;
  onNavigate?: (view: AppView) => void;
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

type ModalType = 'PROFILE' | 'PAYMENT' | 'DOMAIN' | 'NOTIFICATIONS' | 'TEAM' | null;

export const Settings: React.FC<SettingsProps> = ({ onLogout, onNavigate, showNotification }) => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [platformDomain, setPlatformDomain] = useState('app.seudominio.com.br');
  
  const [userData, setUserData] = useState({
      companyName: 'Minha Empresa Ltda',
      cnpj: '00.000.000/0001-91',
      phone: '(11) 99999-9999',
      email: 'contato@minhaempresa.com'
  });

  const handleSaveDomain = (e: React.FormEvent) => {
      e.preventDefault();
      if(showNotification) showNotification('Configurações de domínio salvas. Aguardando propagação.', 'info');
      setActiveModal(null);
  };

  const MenuItem = ({ icon, label, subLabel, onClick }: { icon: React.ReactNode, label: string, subLabel?: string, onClick?: () => void }) => (
    <div 
        onClick={onClick}
        className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700 hover:bg-slate-700 hover:border-indigo-500/50 transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="p-2 bg-slate-900 rounded-lg text-slate-400 group-hover:text-indigo-400 transition-colors border border-slate-800 group-hover:border-indigo-500/30">
          {icon}
        </div>
        <div>
          <h3 className="text-white font-medium text-sm group-hover:text-indigo-200 transition-colors">{label}</h3>
          {subLabel && <p className="text-slate-500 text-xs">{subLabel}</p>}
        </div>
      </div>
      <ChevronRight size={16} className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
    </div>
  );

  return (
    <div className="space-y-6 pb-20 animate-fade-in relative">
      <header>
        <h1 className="text-2xl font-bold text-white mb-2">Configurações</h1>
        <p className="text-slate-400 text-sm">Gerencie sua conta e a identidade da sua plataforma.</p>
      </header>

      <div className="flex items-center gap-4 bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-lg">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-full flex items-center justify-center text-xl font-bold text-white border-4 border-slate-800 shadow-indigo-500/20 shadow-xl">
          JP
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">João Paulo</h2>
          <p className="text-indigo-400 text-xs font-bold uppercase tracking-wider bg-indigo-900/20 px-2 py-0.5 rounded-lg inline-block mt-1 border border-indigo-500/20">Plano Enterprise</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider ml-1 mb-2">Plataforma & White Label</h3>
        <MenuItem 
          icon={<Globe size={20} />} 
          label="Domínio da Plataforma" 
          subLabel={platformDomain}
          onClick={() => setActiveModal('DOMAIN')}
        />
        <MenuItem 
          icon={<User size={20} />} 
          label="Dados da Empresa" 
          subLabel={userData.companyName}
          onClick={() => setActiveModal('PROFILE')}
        />
      </div>

      <div className="space-y-3 pt-4">
        <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider ml-1 mb-2">Financeiro</h3>
        <MenuItem 
          icon={<CreditCard size={20} />} 
          label="Métodos de Pagamento" 
          subLabel="Gerenciar cartões"
          onClick={() => setActiveModal('PAYMENT')}
        />
      </div>

      <button 
        onClick={onLogout}
        className="w-full flex items-center justify-center gap-2 text-red-400 py-4 font-medium hover:text-red-300 transition-colors bg-slate-800/50 hover:bg-red-900/10 rounded-xl border border-transparent hover:border-red-900/30 group mt-6"
      >
        <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
        Sair da Conta
      </button>

      {/* --- DOMAIN MODAL --- */}
      {activeModal === 'DOMAIN' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-8 shadow-2xl relative overflow-y-auto max-h-[90vh]">
                  <button onClick={() => setActiveModal(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white"><X size={24} /></button>
                  <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                    <Globe className="text-indigo-400" /> Domínio Personalizado
                  </h2>
                  <p className="text-slate-400 text-sm mb-6">Remova o link da Vercel e use sua própria marca.</p>

                  <form onSubmit={handleSaveDomain} className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Seu Domínio ou Subdomínio</label>
                          <input 
                            value={platformDomain} 
                            onChange={(e) => setPlatformDomain(e.target.value)}
                            placeholder="ex: app.meusite.com.br"
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 text-white text-sm focus:border-indigo-500 outline-none font-mono"
                          />
                      </div>

                      <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 space-y-5">
                          <h4 className="text-xs font-bold text-indigo-400 uppercase flex items-center gap-2">
                            <Server size={14} /> Configuração de DNS (Vercel)
                          </h4>
                          
                          <div className="space-y-4">
                              <div className="space-y-2">
                                  <p className="text-[10px] text-slate-500 font-bold uppercase">Registro Tipo A (Raiz @)</p>
                                  <div className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800 group">
                                      <code className="text-xs text-indigo-300">76.76.21.21</code>
                                      <button type="button" onClick={() => {navigator.clipboard.writeText('76.76.21.21'); showNotification?.('IP copiado!', 'info');}} className="text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={14}/></button>
                                  </div>
                              </div>

                              <div className="space-y-2">
                                  <p className="text-[10px] text-slate-500 font-bold uppercase">Registro CNAME (www ou subdomínio)</p>
                                  <div className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800 group">
                                      <code className="text-xs text-indigo-300">cname.vercel-dns.com</code>
                                      <button type="button" onClick={() => {navigator.clipboard.writeText('cname.vercel-dns.com'); showNotification?.('CNAME copiado!', 'info');}} className="text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={14}/></button>
                                  </div>
                              </div>
                          </div>

                          <div className="flex items-start gap-3 bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/20">
                              <Info className="text-indigo-400 shrink-0" size={16} />
                              <p className="text-[10px] text-indigo-300 leading-relaxed">
                                Após salvar aqui, você deve adicionar estes registros no seu provedor (Cloudflare, Registro.br, etc). O SSL será gerado automaticamente em até 24h.
                              </p>
                          </div>
                      </div>

                      <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20">
                        <Save size={18} /> Confirmar Domínio
                      </button>
                  </form>
              </div>
          </div>
      )}

      {/* --- PROFILE MODAL (REUSE) --- */}
      {activeModal === 'PROFILE' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
                  <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>
                  <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Building className="text-indigo-400" /> Editar Empresa</h2>
                  <form onSubmit={(e) => { e.preventDefault(); setActiveModal(null); showNotification?.('Dados salvos!', 'success'); }} className="space-y-4">
                      <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Razão Social</label>
                          <input value={userData.companyName} onChange={(e) => setUserData({...userData, companyName: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:border-indigo-500 outline-none" />
                      </div>
                      <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 mt-2"><Save size={18} /> Salvar Alterações</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
