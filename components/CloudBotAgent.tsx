
import React, { useState, useEffect, useRef } from 'react';
import { Bot, Terminal, Activity, Zap, ShieldAlert, CheckCircle2, Loader2, Play, Pause, Settings, RefreshCw, BarChart3, Database, Globe, BrainCircuit, Sparkles, MessageSquare, Briefcase, Link, Cloud, WifiOff, Youtube, Scissors, ChevronRight, Eye } from 'lucide-react';
import { AppView } from '../types';
import { scoutViralContent } from '../services/geminiService';

interface AgentLog {
    timestamp: string;
    message: string;
    type: 'INFO' | 'ACTION' | 'OPTIMIZATION' | 'ALERT';
}

export const CloudBotAgent: React.FC<{ showNotification?: any, onNavigate?: any }> = ({ showNotification, onNavigate }) => {
    const [isRunning, setIsRunning] = useState(true);
    const [isCloudConnected, setIsCloudConnected] = useState(false);
    const [logs, setLogs] = useState<AgentLog[]>([
        { timestamp: '10:00:05', message: 'Iniciando Kernel SuperAds...', type: 'INFO' },
    ]);
    const [status, setStatus] = useState<'IDLE' | 'THINKING' | 'OPTIMIZING' | 'SCOUTING'>('IDLE');
    const [progress, setProgress] = useState(0);
    const [discoveries, setDiscoveries] = useState<any[]>([]);
    const [scoutingNiche, setScoutingNiche] = useState('Marketing Digital e Empreendedorismo');
    const logEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const savedConfigs = localStorage.getItem('superads_v26_full_configs');
        if (savedConfigs) {
            const configs = JSON.parse(savedConfigs);
            const isConnected = configs.some((c: any) => c.id === 'MAKE' && c.status === 'CONNECTED');
            if (isConnected) {
                setIsCloudConnected(true);
                addLog("CloudBot Autonomous Bridge detectada via Make.com. Operando em modo FULL CLOUD.", "INFO");
            } else {
                addLog("Aviso: CloudBot Bridge não ativa. Operando em modo de varredura local.", "ALERT");
            }
        }

        if (isRunning) {
            const interval = setInterval(simulateAgentAction, 10000);
            // Primeira varredura automática de virais
            handleScoutVirals();
            return () => clearInterval(interval);
        }
    }, [isRunning]);

    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const addLog = (message: string, type: AgentLog['type']) => {
        const timestamp = new Date().toLocaleTimeString('pt-BR', { hour12: false });
        setLogs(prev => [...prev.slice(-19), { timestamp, message, type }]);
    };

    const handleScoutVirals = async () => {
        if (status === 'SCOUTING') return;
        setStatus('SCOUTING');
        addLog(`Iniciando Neural Scout para o nicho: ${scoutingNiche}...`, "ACTION");
        try {
            const result = await scoutViralContent(scoutingNiche);
            if (result && result.discoveries) {
                setDiscoveries(result.discoveries);
                addLog(`Encontradas ${result.discoveries.length} novas oportunidades virais postadas hoje.`, "OPTIMIZATION");
            }
        } catch (e) {
            addLog("Falha ao acessar radar de vídeos globais.", "ALERT");
        } finally {
            setStatus('IDLE');
        }
    };

    const simulateAgentAction = async () => {
        if (status === 'SCOUTING') return;
        setStatus('THINKING');
        setProgress(0);
        
        const actions = [
            { msg: "Monitorando taxas de clique na Meta Ads...", type: "ACTION" },
            { msg: "Varrendo podcasts recém-saídos no YouTube...", type: "ACTION" },
            { msg: "ROAS da Campanha 'Promo Verão' caiu para 2.1. Sugerindo ajuste.", type: "OPTIMIZATION" },
            { msg: "Identificado novo competidor agressivo no nicho Digital.", type: "ALERT" },
            { msg: "Gerando meta-data para os clips minerados hoje.", type: "ACTION" },
            { msg: "Lead qualificada como 98% Match. Enviando para CRM Sniper.", type: "OPTIMIZATION" }
        ];

        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        
        for(let i=0; i<=100; i+=20) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 200));
        }

        addLog(randomAction.msg, randomAction.type as any);
        setStatus('IDLE');
    };

    const sendToClipador = (video: any) => {
        localStorage.setItem('superads_scouted_video', JSON.stringify(video));
        showNotification?.("Vídeo enviado para a mesa do Clipador Studio!", "success");
        onNavigate(AppView.CLIPADOR_STUDIO);
    };

    return (
        <div className="space-y-6 pb-20 animate-fade-in max-w-7xl mx-auto px-4 h-full flex flex-col">
            <header className="flex justify-between items-center mt-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/20 ring-2 ring-emerald-400/30">
                        <Bot className="text-white" size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">CLOUDBOT <span className="text-emerald-400">SCOUT</span></h1>
                        <p className="text-slate-400 text-sm font-medium">Automação de Inteligência e Mineração de Viralidade.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleScoutVirals}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg transition-all"
                    >
                        {status === 'SCOUTING' ? <Loader2 className="animate-spin" size={14}/> : <RefreshCw size={14}/>}
                        Varredura Manual
                    </button>
                    <button 
                        onClick={() => setIsRunning(!isRunning)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isRunning ? 'bg-red-600/10 text-red-500 border border-red-500/30' : 'bg-emerald-600 text-white'}`}
                    >
                        {isRunning ? <Pause size={14} /> : <Play size={14} />}
                        {isRunning ? 'Pausar Agente' : 'Ativar Agente'}
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
                {/* Terminal de Logs */}
                <div className="lg:col-span-2 space-y-6 flex flex-col">
                    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] flex flex-col shadow-2xl overflow-hidden min-h-[350px] relative">
                        <div className="p-4 border-b border-slate-900 bg-slate-900/50 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Terminal size={16} className="text-emerald-400" />
                                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Neural Logic Stream</span>
                            </div>
                            <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-red-500/30"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500/30"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/30"></div>
                            </div>
                        </div>
                        <div className="flex-1 p-6 font-mono text-xs overflow-y-auto custom-scrollbar space-y-2 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
                            {logs.map((log, i) => (
                                <div key={i} className="flex gap-3 animate-fade-in">
                                    <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                                    <span className={`font-bold ${
                                        log.type === 'ACTION' ? 'text-indigo-400' :
                                        log.type === 'OPTIMIZATION' ? 'text-emerald-400' :
                                        log.type === 'ALERT' ? 'text-pink-500' :
                                        'text-slate-400'
                                    }`}>
                                        {log.type === 'ACTION' ? '>>' : log.type === 'OPTIMIZATION' ? '++' : log.type === 'ALERT' ? '!!' : '--'}
                                    </span>
                                    <span className="text-slate-400">{log.message}</span>
                                </div>
                            ))}
                            <div ref={logEndRef} />
                        </div>
                    </div>

                    {/* DESCOBERTAS RADAR */}
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center justify-between px-4">
                            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                                <Zap className="text-yellow-400" size={16} /> Radar de Tendências (Postados Hoje)
                            </h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {discoveries.map((disc, idx) => (
                                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-[2rem] p-5 hover:border-emerald-500/40 transition-all group relative overflow-hidden shadow-xl">
                                    <div className="aspect-video bg-slate-950 rounded-xl mb-4 overflow-hidden relative border border-slate-800">
                                        <Youtube className="absolute top-2 right-2 text-red-500" size={18} />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                        <div className="absolute bottom-2 left-2 right-2">
                                            <p className="text-[9px] text-white font-black uppercase truncate">{disc.platform}</p>
                                        </div>
                                    </div>
                                    <h4 className="text-white font-bold text-xs line-clamp-2 mb-2">{disc.title}</h4>
                                    <p className="text-slate-500 text-[10px] leading-relaxed mb-4">{disc.whyViral}</p>
                                    <button 
                                        onClick={() => sendToClipador(disc)}
                                        className="w-full bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 border border-emerald-500/20"
                                    >
                                        <Scissors size={12} /> Cortar Clips IA
                                    </button>
                                </div>
                            ))}
                            {discoveries.length === 0 && (
                                <div className="col-span-3 py-12 text-center bg-slate-900/30 rounded-[2rem] border-2 border-dashed border-slate-800">
                                    <Eye className="mx-auto text-slate-800 mb-3" size={32} />
                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest italic">Aguardando Varredura Neural...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Status & Control Panel */}
                <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3.5rem] shadow-xl relative overflow-hidden flex flex-col justify-between h-full">
                        <div className={`absolute inset-0 bg-emerald-600/5 transition-opacity duration-1000 ${status !== 'IDLE' ? 'opacity-100' : 'opacity-0'}`}></div>
                        
                        <div className="space-y-6 relative z-10">
                            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                                <Activity className="text-emerald-400" size={18} /> Neural State
                            </h3>
                            <div className="text-center py-4">
                                <p className={`text-4xl font-black tracking-tighter italic transition-colors ${status === 'SCOUTING' ? 'text-indigo-400' : 'text-white'}`}>
                                    {status === 'IDLE' ? 'IDLE' : status === 'THINKING' ? 'AI THINK' : 'SCOUTING'}
                                </p>
                                <p className="text-[10px] text-slate-500 font-black uppercase mt-2 tracking-widest">v26 Sniper Engine</p>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                    <span>Ciclo de Aprendizado</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-8 border-t border-slate-800 mt-8 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest ml-1">Nicho de Varredura</label>
                                <input 
                                    value={scoutingNiche} 
                                    onChange={e => setScoutingNiche(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white font-bold outline-none focus:border-emerald-500" 
                                />
                            </div>
                            <div className="flex gap-3">
                                <div className="flex-1 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                                    <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Vídeos Scan</p>
                                    <p className="text-xl font-black text-white">4.2k</p>
                                </div>
                                <div className="flex-1 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                                    <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Viral Match</p>
                                    <p className="text-xl font-black text-emerald-400">12</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="mt-auto bg-slate-900/80 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-800 flex items-center gap-5 shadow-2xl">
                <div className="p-4 bg-emerald-600/20 text-emerald-400 rounded-2xl shadow-inner"><BrainCircuit size={28} /></div>
                <div className="flex-1">
                    <h4 className="text-white font-black text-sm uppercase tracking-tight italic">Operação Autônoma 24/7 Ativa</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        O CloudBot está configurado para varrer o YouTube e as principais redes sociais a cada 60 minutos em busca de cortes. Toda vez que um podcast relevante for detectado, ele aparecerá no seu radar acima.
                    </p>
                </div>
                <div className="hidden md:flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Sincronizado</span>
                </div>
            </footer>
        </div>
    );
};
