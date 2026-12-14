
import React, { useRef, useEffect, useState } from 'react';
import { AppView } from '../types';
import { LayoutDashboard, PlusCircle, Settings, Rocket, Zap, Clapperboard, Radar, MessageSquare, LayoutTemplate, GraduationCap, BarChart3, LogOut, Menu, Newspaper, Users, X, Home, ShieldCheck, Timer, GitBranch, BrainCircuit, Globe, Video, Bot, Clapperboard as MovieIcon, Sparkles } from 'lucide-react';
import { VoiceAssistant } from './VoiceAssistant';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  setView: (view: AppView) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentView]);

  if (currentView === AppView.LOGIN) {
    return <main className="h-full w-full bg-slate-950 text-slate-50">{children}</main>;
  }

  const navigate = (view: AppView) => {
    setView(view);
    setIsMobileMenuOpen(false);
  };

  const menuItems = [
    { view: AppView.DASHBOARD, label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { view: AppView.SALES_MACHINE, label: 'Máquina de Vendas', icon: <Zap size={20} /> },
    { view: AppView.BROKER_SUITE, label: 'Central do Corretor', icon: <Users size={20} /> },
    { view: AppView.ARCADS_STUDIO, label: 'Arcads Studio', icon: <Sparkles size={20} className="text-indigo-400" /> },
    { view: AppView.CLIPADOR_STUDIO, label: 'Clipador Studio', icon: <MovieIcon size={20} className="text-orange-400" /> },
    { view: AppView.CLOUDBOT_AGENT, label: 'CloudBot Autônomo', icon: <Bot size={20} className="text-emerald-400" /> },
    { view: AppView.LIVE_SALES, label: 'Vendedor Live IA', icon: <Video size={20} className="text-pink-500" /> },
    { view: AppView.LAUNCH_CENTER, label: 'Publicar Global', icon: <Rocket size={20} className="text-indigo-400" /> },
    { view: AppView.BRAIN_CENTER, label: 'Brain IA', icon: <BrainCircuit size={20} className="text-pink-400" /> },
    { view: AppView.SALES_ACCELERATOR, label: 'Acelerador FSE', icon: <Zap size={20} className="text-yellow-400" /> },
    { view: AppView.SALES_FLOW, label: 'Fluxo Automação', icon: <GitBranch size={20} className="text-indigo-400" /> },
    { view: AppView.CREATE_CAMPAIGN, label: 'Nova Campanha', icon: <PlusCircle size={20} /> },
    { view: AppView.SOCIAL_CONTENT, label: 'Estúdio Criativo', icon: <Clapperboard size={20} /> },
    { view: AppView.MARKET_INTELLIGENCE, label: 'Inteligência', icon: <Radar size={20} /> },
    { view: AppView.CRM, label: 'CRM Sniper', icon: <Users size={20} /> },
    { view: AppView.LANDING_PAGE, label: 'Landing Pages', icon: <LayoutTemplate size={20} /> },
    { view: AppView.INTEGRATIONS, label: 'Conexões', icon: <Zap size={20} /> },
    { view: AppView.OPTIMIZATION, label: 'Auditoria', icon: <ShieldCheck size={20} /> },
    { view: AppView.BLOG, label: 'Notícias', icon: <Newspaper size={20} /> },
    { view: AppView.ACADEMY, label: 'Academy', icon: <GraduationCap size={20} /> },
    { view: AppView.AFFILIATES, label: 'Parceiros', icon: <Users size={20} /> },
    { view: AppView.SETTINGS, label: 'Configurações', icon: <Settings size={20} /> },
    { view: AppView.SAAS_PLANS, label: 'Planos', icon: <Rocket size={20} /> },
    { view: AppView.PROOF, label: 'Prova de Resultado', icon: <BarChart3 size={20} /> },
    { view: AppView.ONBOARDING, label: 'Onboarding', icon: <Users size={20} /> },
    { view: AppView.ADMIN_SAAS, label: 'Admin SaaS', icon: <ShieldCheck size={20} /> },
    { view: AppView.LEGAL, label: 'Termos e Privacidade', icon: <ShieldCheck size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50 overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col sb-sidebar">
        <div className="p-6 flex items-center gap-3">
          <div className="sb-logo-mark w-11 h-11 rounded-2xl flex items-center justify-center">
            <Rocket size={22} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">SuperAds<span className="sb-gold">IA</span></h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Máquina de anúncios</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.view}
              onClick={() => navigate(item.view)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                currentView === item.view 
                  ? 'sb-nav-active' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className={`${currentView === item.view ? 'text-white' : 'text-slate-400 group-hover:text-[#e8c766]'} transition-colors`}>
                {item.icon}
              </div>
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
           <button 
             onClick={() => navigate(AppView.LAUNCH_CENTER)}
             className="w-full sb-cta p-4 rounded-xl text-center border border-white/10 hover:opacity-90 transition-opacity group"
           >
              <p className="text-[10px] text-[#050816]/70 font-bold uppercase mb-1">Status Ecossistema</p>
              <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <p className="text-xs font-bold uppercase group-hover:underline">Pronto para Lançar</p>
              </div>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        <header className="md:hidden h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-4 z-20">
          <div className="flex items-center gap-2">
             <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -ml-2 text-slate-300 hover:text-white">
                <Menu size={24} />
             </button>
             <span className="font-bold text-lg">SuperAds<span className="sb-gold">IA</span></span>
          </div>
          <div className="sb-logo-mark w-9 h-9 rounded-full flex items-center justify-center text-xs font-black">
            SB
          </div>
        </header>

        <main ref={mainScrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8 relative bg-[radial-gradient(900px_420px_at_80%_-10%,rgba(201,162,39,.10),transparent_60%),#070b1f]">
           {children}
        </main>
        
        <VoiceAssistant onNavigate={navigate} />

        <div className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-slate-900/95 backdrop-blur border-t border-slate-800 flex justify-around items-center px-2 z-30 pb-2">
            <MobileNavItem 
              view={AppView.DASHBOARD} 
              current={currentView} 
              onClick={() => navigate(AppView.DASHBOARD)} 
              icon={<Home size={22} />} 
              label="Home" 
            />
            <MobileNavItem 
              view={AppView.CLOUDBOT_AGENT} 
              current={currentView} 
              onClick={() => navigate(AppView.CLOUDBOT_AGENT)} 
              icon={<Bot size={22} />} 
              label="Bot" 
            />
            <MobileNavItem 
              view={AppView.CREATE_CAMPAIGN} 
              current={currentView} 
              onClick={() => navigate(AppView.CREATE_CAMPAIGN)} 
              icon={<PlusCircle size={22} />} 
              label="Criar" 
            />
             <MobileNavItem 
              view={AppView.CRM} 
              current={currentView} 
              onClick={() => navigate(AppView.CRM)} 
              icon={<MessageSquare size={22} />} 
              label="CRM" 
            />
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsMobileMenuOpen(false)} />
           <div className="relative w-3/4 max-w-xs bg-slate-900 h-full border-r border-slate-800 flex flex-col shadow-2xl animate-slide-in-left">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                  <h2 className="font-bold text-xl text-white">Menu</h2>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                      <X size={24} />
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                 {menuItems.map((item) => (
                    <button
                      key={item.view}
                      onClick={() => navigate(item.view)}
                      className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all ${
                        currentView === item.view 
                          ? 'sb-nav-active' 
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span className="font-medium">{item.label}</span>
                    </button>
                 ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const MobileNavItem = ({ view, current, onClick, icon, label }: any) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full h-full pt-2 ${current === view ? 'text-[#e8c766]' : 'text-slate-500'}`}>
      <div className={`mb-1 transition-transform duration-200 ${current === view ? 'scale-110 -translate-y-1' : ''}`}>
        {icon}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
);
