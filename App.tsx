
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { SalesMachine } from './components/SalesMachine';
import { BrokerSuite } from './components/BrokerSuite';
import { CreateCampaign } from './components/CreateCampaign';
import { Integrations } from './components/Integrations';
import { Optimization } from './components/Optimization';
import { AuthGate, type AuthState } from './components/AuthGate';
import { signOut, listGenerations } from './services/supabase';
import { SocialContent } from './components/SocialContent';
import { Settings } from './components/Settings';
import { MarketIntelligence } from './components/MarketIntelligence';
import { CrmAutomation } from './components/CrmAutomation';
import { LandingPageBuilder } from './components/LandingPageBuilder';
import { Academy } from './components/Academy';
import { Blog } from './components/Blog';
import { Affiliates } from './components/Affiliates';
import { TermsOfUse } from './components/TermsOfUse';
import { SaasPlans, Onboarding, AdminMetricsPage, LegalPage, ProofDashboard } from './components/Saas';
import { SalesAccelerator } from './components/SalesAccelerator';
import { SalesFlowManager } from './components/SalesFlowManager';
import { BrainCenter } from './components/BrainCenter';
import { LaunchCenter } from './components/LaunchCenter';
import { LiveSales } from './components/LiveSales';
import { CloudBotAgent } from './components/CloudBotAgent';
import { ClipadorStudio } from './components/ClipadorStudio';
import { ArcadsStudio } from './components/ArcadsStudio';
import { AppView, GeneratedCampaign, Platform, CampaignObjective, PlatformWallet } from './types';
import { CheckCircle2, AlertCircle, X, ShieldAlert, Sparkles, Cpu, Globe } from 'lucide-react';

const APP_VERSION = "v25.3.0-STABLE";

const INITIAL_WALLETS: PlatformWallet[] = [
  { platform: Platform.META, balance: 1500.00, dailySpend: 45.00 },
  { platform: Platform.GOOGLE, balance: 800.00, dailySpend: 30.00 },
  { platform: Platform.TIKTOK, balance: 500.00, dailySpend: 25.00 },
  { platform: Platform.LINKEDIN, balance: 0.00, dailySpend: 0.00 },
];

function Workspace({ auth }: { auth: AuthState }) {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [generationCount, setGenerationCount] = useState(0);
  useEffect(() => { listGenerations(100).then((g) => setGenerationCount(g.length)).catch(() => setGenerationCount(0)); }, [auth.session.user.id, currentView]);
  const [campaigns, setCampaigns] = useState<GeneratedCampaign[]>(() => {
    const saved = localStorage.getItem('superads_campaigns');
    return saved ? JSON.parse(saved) : [];
  });
  const [wallets, setWallets] = useState<PlatformWallet[]>(() => {
    const saved = localStorage.getItem('superads_wallets');
    return saved ? JSON.parse(saved) : INITIAL_WALLETS;
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    localStorage.setItem('superads_campaigns', JSON.stringify(campaigns));
    localStorage.setItem('superads_wallets', JSON.stringify(wallets));
  }, [campaigns, wallets]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddCampaign = (campaign: GeneratedCampaign) => {
    const wallet = wallets.find(w => w.platform === campaign.platforms[0]);
    if (wallet && wallet.balance < 50) {
      showNotification(`Saldo insuficiente em ${campaign.platforms[0]}.`, 'error');
      return;
    }
    setCampaigns(prev => [campaign, ...prev]);
    showNotification('Campanha lançada com sucesso!', 'success');
  };

  const handleTopUp = (platform: Platform, amount: number) => {
    setWallets(prev => prev.map(w => w.platform === platform ? { ...w, balance: w.balance + amount } : w));
    showNotification(`Recarga de R$ ${amount.toFixed(2)} confirmada!`, 'success');
  };

  const renderView = () => {
    const commonProps = { showNotification, onNavigate: setCurrentView };
    
    const viewContent = (() => {
      switch (currentView) {
        case AppView.DASHBOARD: return <Dashboard campaigns={campaigns} wallets={wallets} onTopUp={handleTopUp} {...commonProps} />;
        case AppView.SALES_MACHINE: return <SalesMachine />;
        case AppView.BROKER_SUITE: return <BrokerSuite />;
        case AppView.CREATE_CAMPAIGN: return <CreateCampaign campaignCount={campaigns.length} onAddCampaign={handleAddCampaign} onFinish={() => setCurrentView(AppView.DASHBOARD)} {...commonProps} />;
        case AppView.INTEGRATIONS: return <Integrations {...commonProps} />;
        case AppView.OPTIMIZATION: return <Optimization {...commonProps} />;
        case AppView.SOCIAL_CONTENT: return <SocialContent {...commonProps} />;
        case AppView.SETTINGS: return <Settings onLogout={() => void signOut()} {...commonProps} />;
        case AppView.MARKET_INTELLIGENCE: return <MarketIntelligence {...commonProps} />;
        case AppView.CRM: return <CrmAutomation {...commonProps} />;
        case AppView.LANDING_PAGE: return <LandingPageBuilder {...commonProps} />;
        case AppView.ACADEMY: return <Academy {...commonProps} />;
        case AppView.BLOG: return <Blog {...commonProps} />;
        case AppView.AFFILIATES: return <Affiliates {...commonProps} />;
        case AppView.SALES_ACCELERATOR: return <SalesAccelerator {...commonProps} />;
        case AppView.SALES_FLOW: return <SalesFlowManager {...commonProps} />;
        case AppView.BRAIN_CENTER: return <BrainCenter campaigns={campaigns} {...commonProps} />;
        case AppView.LAUNCH_CENTER: return <LaunchCenter {...commonProps} />;
        case AppView.LIVE_SALES: return <LiveSales {...commonProps} />;
        case AppView.CLOUDBOT_AGENT: return <CloudBotAgent {...commonProps} />;
        case AppView.CLIPADOR_STUDIO: return <ClipadorStudio {...commonProps} />;
        case AppView.ARCADS_STUDIO: return <ArcadsStudio {...commonProps} />;
        case AppView.TERMS: return <TermsOfUse onBack={() => setCurrentView(AppView.SETTINGS)} />;
        case AppView.SAAS_PLANS: return <div className="p-6"><SaasPlans /></div>;
        case AppView.PROOF: return <div className="p-6"><ProofDashboard /></div>;
        case AppView.ONBOARDING: return <div className="p-6"><Onboarding onDone={() => void auth.refreshProfile()} /></div>;
        case AppView.ADMIN_SAAS: return <div className="p-6"><AdminMetricsPage /></div>;
        case AppView.LEGAL: return <div className="p-6"><LegalPage /></div>;
        default: return <Dashboard campaigns={campaigns} wallets={wallets} onTopUp={handleTopUp} {...commonProps} />;
      }
    })();

    return (
      <div className="flex flex-col h-full w-full overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-2.5 flex items-center justify-between shadow-2xl z-[9999] border-b border-indigo-500/30">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <Cpu size={16} className="text-indigo-400 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{APP_VERSION}</span>
            </div>
            <div className="h-4 w-px bg-slate-700"></div>
            <div className="flex items-center gap-2">
                <Globe size={14} className="text-emerald-400" />
                <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Neural Network: ACTIVE</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] font-black uppercase opacity-60">Status: Operacional</span>
          </div>
        </div>

        <div className="flex-1 relative overflow-y-auto custom-scrollbar bg-slate-950">
          {viewContent}
        </div>
      </div>
    );
  };

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      {notification && (
        <div className={`fixed top-14 right-8 z-[200] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl border-2 animate-slide-in-right ${notification.type === 'success' ? 'bg-emerald-600 border-emerald-400' : 'bg-red-600 border-red-400'} text-white`}>
            {notification.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            <span className="text-base font-bold tracking-tight">{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-2 opacity-50 hover:opacity-100"><X size={16}/></button>
        </div>
      )}
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <AuthGate appTitle="SuperAds IA">
      {(auth) => <Workspace auth={auth} />}
    </AuthGate>
  );
}

export default App;
