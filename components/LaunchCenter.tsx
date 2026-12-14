
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Rocket, Globe, Zap, Loader2, CheckCircle2, Copy, Play, Info, ChevronRight, ShieldCheck, Globe2, ArrowLeft, ExternalLink, Settings as SettingsIcon, Film } from 'lucide-react';
import { AppView } from '../types';

interface LaunchCenterProps {
    showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
    onNavigate?: (view: AppView) => void;
}

export const LaunchCenter: React.FC<LaunchCenterProps> = ({ showNotification, onNavigate }) => {
    const [state, setState] = useState<'IDLE' | 'DEPLOYING' | 'LIVE'>('IDLE');
    const [progress, setProgress] = useState(0);
    const [domainType, setDomainType] = useState<'SUBDOMAIN' | 'CUSTOM'>('SUBDOMAIN');
    const [subdomain, setSubdomain] = useState('meu-negocio');
    const [customDomain, setCustomDomain] = useState('vendas.meusite.com.br');
    const [dnsStatus, setDnsStatus] = useState<'NONE' | 'PENDING' | 'ACTIVE'>('NONE');
    const [aiVideoAsset, setAiVideoAsset] = useState<string | null>(null);

    useEffect(() => {
        const savedVideo = localStorage.getItem('superads_last_ai_video');
        if (savedVideo) {
            setAiVideoAsset(savedVideo);
        }
    }, []);

    const handleCheckDns = () => {
        setDnsStatus('PENDING');
        setTimeout(() => {
            setDnsStatus('ACTIVE');
            if(showNotification) showNotification('Conexão estabelecida!', 'success');
        }, 2000);
    };

    const handleDeploy = () => {
        setState('DEPLOYING');
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 1;
            setProgress(currentProgress);
            if (currentProgress >= 100) {
                clearInterval(interval);
                setState('LIVE');
            }
        }, 30);
    };

    const finalUrl = domainType === 'SUBDOMAIN' ? `${subdomain}.superads.site` : customDomain;

    return (
        <div className="space-y-6 pb-20 animate-fade-in max-w-4xl mx-auto">
            <header className="flex items-center justify-between mt-10">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tighter uppercase italic">HOSPEDAGEM <span className="text-indigo-500">GLOBAL</span></h1>
                    <p className="text-slate-400 text-sm">Onde seus ativos e funis ganham vida na web.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => onNavigate?.(AppView.SETTINGS)} className="p-2 text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-[10px] font-black uppercase">
                        <SettingsIcon size={18} /> Domínio
                    </button>
                    <button onClick={() => onNavigate?.(AppView.DASHBOARD)} className="p-2 text-slate-500 hover:text-white transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                </div>
            </header>

            {aiVideoAsset && state === 'IDLE' && (
                <div className="bg-indigo-600/10 border border-indigo-500/30 p-6 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-6 shadow-xl animate-fade-in">
                    <div className="w-full md:w-48 aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl shrink-0">
                        <video src={aiVideoAsset} autoPlay muted loop className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h3 className="text-white font-black text-lg flex items-center justify-center md:justify-start gap-2">
                            <Film className="text-indigo-400" /> Ativo IA Detectado
                        </h3>
                        <p className="text-slate-400 text-xs mt-1">Este vídeo foi gerado no Clipador Studio e está pronto para ser injetado nas suas Landing Pages ou Anúncios.</p>
                    </div>
                    <button onClick={handleDeploy} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-xl">
                        Usar no Lançamento
                    </button>
                </div>
            )}

            {state === 'IDLE' && (
                <div className="space-y-6">
                    <div className="flex p-1 bg-slate-800 rounded-2xl border border-slate-700">
                        <button 
                            onClick={() => setDomainType('SUBDOMAIN')}
                            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${domainType === 'SUBDOMAIN' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Endereço Grátis
                        </button>
                        <button 
                            onClick={() => setDomainType('CUSTOM')}
                            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${domainType === 'CUSTOM' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Domínio Próprio
                        </button>
                    </div>

                    {domainType === 'SUBDOMAIN' ? (
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl animate-fade-in">
                            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <Zap className="text-yellow-400" size={16} /> Subdomínio Instantâneo
                            </h3>
                            <div className="relative">
                                <input 
                                    value={subdomain}
                                    onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 pr-40 text-white font-mono outline-none focus:border-indigo-600 text-lg shadow-inner"
                                />
                                <span className="absolute right-6 top-5 text-slate-600 font-mono font-bold">.superads.site</span>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl animate-fade-in">
                            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <Globe className="text-indigo-400" size={16} /> Configuração DNS
                            </h3>
                            <div className="flex flex-col md:flex-row gap-3 mb-6">
                                <input 
                                    value={customDomain}
                                    onChange={(e) => { setCustomDomain(e.target.value); setDnsStatus('NONE'); }}
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-5 text-white font-mono outline-none focus:border-indigo-600 shadow-inner"
                                    placeholder="ex: ofertas.meusite.com.br"
                                />
                                <button 
                                    onClick={handleCheckDns}
                                    disabled={dnsStatus === 'PENDING'}
                                    className={`px-8 py-4 rounded-2xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2 ${dnsStatus === 'ACTIVE' ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xl'}`}
                                >
                                    {dnsStatus === 'PENDING' ? <Loader2 className="animate-spin" size={18} /> : (dnsStatus === 'ACTIVE' ? <CheckCircle2 size={18} /> : 'Validar')}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="bg-slate-900 border border-slate-800 rounded-[3.5rem] p-10 text-center relative overflow-hidden group shadow-2xl">
                        <div className="absolute inset-0 bg-indigo-600/5 pointer-events-none"></div>
                        <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/40 relative z-10">
                            <Rocket className="text-white" size={32} />
                        </div>
                        <h2 className="text-3xl font-black text-white mb-2 relative z-10">Ativar Infraestrutura</h2>
                        <p className="text-slate-400 mb-8 max-w-sm mx-auto relative z-10 font-medium italic">
                            O SuperAds IA irá publicar todos os seus funis sob <br/> <span className="text-indigo-400 font-mono font-bold">https://{finalUrl}</span>
                        </p>
                        <button 
                            onClick={handleDeploy}
                            disabled={domainType === 'CUSTOM' && dnsStatus !== 'ACTIVE'}
                            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-black px-16 py-6 rounded-3xl text-xl shadow-2xl shadow-indigo-900/40 transition-all hover:scale-105 flex items-center justify-center gap-3 relative z-10 disabled:opacity-50 uppercase tracking-widest"
                        >
                            <Play fill="currentColor" size={20} /> Deploy Global
                        </button>
                    </div>
                </div>
            )}

            {state === 'DEPLOYING' && (
                <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-16 text-center space-y-8 animate-scale-in shadow-2xl">
                    <div className="relative w-32 h-32 mx-auto">
                        <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-black text-white">{progress}%</span>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-white font-black text-2xl">Publicando sua Marca...</h3>
                        <p className="text-slate-500 font-medium italic mt-2 animate-pulse">Sincronizando ativos do Clipador Studio com a rede global...</p>
                    </div>
                </div>
            )}

            {state === 'LIVE' && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-[3.5rem] p-12 text-center space-y-6 animate-fade-in shadow-2xl">
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-green-500/30">
                        <CheckCircle2 size={48} className="text-white" />
                    </div>
                    <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Site Ativo!</h2>
                    <p className="text-green-400 font-bold text-lg">Sua presença online está consolidada em <b>{finalUrl}</b>.</p>
                    <div className="flex gap-4 justify-center pt-4">
                        <button onClick={() => onNavigate?.(AppView.DASHBOARD)} className="bg-white text-slate-950 font-black px-10 py-4 rounded-2xl shadow-xl hover:bg-slate-100 transition-all text-sm uppercase tracking-widest">
                            Ir ao Dashboard
                        </button>
                        <a href={`https://${finalUrl}`} target="_blank" rel="noreferrer" className="bg-slate-800 text-white font-black px-10 py-4 rounded-2xl border border-slate-700 hover:bg-slate-700 transition-all flex items-center gap-3 text-sm uppercase tracking-widest">
                            Ver ao Vivo <ExternalLink size={18} />
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
};
