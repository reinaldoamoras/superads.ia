
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { 
    Users, Video, Mic2, Sparkles, 
    Wand2, Play, Download, RefreshCcw, 
    CheckCircle2, Loader2, AlertCircle, 
    ChevronRight, Globe, Zap, Cpu, 
    MessageSquare, Languages, Smile, 
    Clock, Settings, Rocket, ShieldCheck,
    Plus, Trash2, Copy, Eye
} from 'lucide-react';
import { AppView } from '../types';

interface ArcadsStudioProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

const AI_ACTORS = [
  { id: 1, name: 'Lucas', gender: 'Masculino', age: '25-30', style: 'Casual/Tech', image: 'https://picsum.photos/seed/actor1/400/600' },
  { id: 2, name: 'Bia', gender: 'Feminino', age: '20-25', style: 'Lifestyle/Fashion', image: 'https://picsum.photos/seed/actor2/400/600' },
  { id: 3, name: 'Ricardo', gender: 'Masculino', age: '40-45', style: 'Executivo/Sério', image: 'https://picsum.photos/seed/actor3/400/600' },
  { id: 4, name: 'Julia', gender: 'Feminino', age: '30-35', style: 'Fitness/Saúde', image: 'https://picsum.photos/seed/actor4/400/600' },
  { id: 5, name: 'Enzo', gender: 'Masculino', age: '18-22', style: 'Gamer/GenZ', image: 'https://picsum.photos/seed/actor5/400/600' },
  { id: 6, name: 'Helena', gender: 'Feminino', age: '45-50', style: 'Mãe/Confiável', image: 'https://picsum.photos/seed/actor6/400/600' },
];

const VOICES = [
  { id: 'pt-BR-1', name: 'Antônio (Natural)', lang: 'Português', tone: 'Confiante' },
  { id: 'pt-BR-2', name: 'Fernanda (Suave)', lang: 'Português', tone: 'Acolhedor' },
  { id: 'en-US-1', name: 'James (Global)', lang: 'Inglês', tone: 'Profissional' },
  { id: 'es-ES-1', name: 'Mateo (Latino)', lang: 'Espanhol', tone: 'Energético' },
];

export const ArcadsStudio: React.FC<ArcadsStudioProps> = ({ showNotification, onNavigate }) => {
    const [selectedActor, setSelectedActor] = useState(AI_ACTORS[0]);
    const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);
    const [script, setScript] = useState('');
    const [emotion, setEmotion] = useState('Enthusiastic');
    const [loading, setLoading] = useState(false);
    const [resultVideo, setResultVideo] = useState<string | null>(null);
    const [step, setStep] = useState(1);

    const handleGenerate = async () => {
        if (!script) {
            showNotification?.("Por favor, insira um roteiro.", "error");
            return;
        }
        setLoading(true);
        setResultVideo(null);
        
        try {
            // Simulação de processamento Arcads AI
            showNotification?.("Sincronizando Ator IA com roteiro...", "info");
            await new Promise(resolve => setTimeout(resolve, 3000));
            showNotification?.("Renderizando expressões faciais e emoções...", "info");
            await new Promise(resolve => setTimeout(resolve, 3000));
            showNotification?.("Finalizando edição automatizada Arcads...", "info");
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Vídeo de exemplo
            const videoUrl = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4";
            setResultVideo(videoUrl);
            showNotification?.("Vídeo Arcads gerado com sucesso!", "success");
            setStep(3);
        } catch (e) {
            showNotification?.("Erro ao gerar vídeo com Arcads AI.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-fade-in max-w-7xl mx-auto px-4">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end mt-10 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-indigo-600 p-2 rounded-lg">
                            <Video className="text-white" size={20} />
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">ARCADS <span className="text-indigo-500 text-3xl">STUDIO</span></h1>
                    </div>
                    <p className="text-slate-400 text-sm">Atores de Marketing IA com controle total de emoções e vozes nativas.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => onNavigate?.(AppView.DASHBOARD)}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all shadow-xl"
                    >
                        <RefreshCcw size={20} />
                    </button>
                    <div className="bg-indigo-600/10 border border-indigo-500/20 px-4 py-2 rounded-full flex items-center gap-3">
                        <Zap className="text-indigo-400 animate-pulse" size={18} />
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Arcads Engine v2.5</span>
                    </div>
                </div>
            </header>

            {/* Stepper */}
            <div className="flex items-center justify-center gap-4 mb-8">
                {[1, 2, 3].map((s) => (
                    <React.Fragment key={s}>
                        <div 
                            onClick={() => setStep(s)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-black cursor-pointer transition-all ${step === s ? 'bg-indigo-600 text-white scale-110 shadow-lg shadow-indigo-500/40' : 'bg-slate-800 text-slate-500 hover:bg-slate-700'}`}
                        >
                            {s}
                        </div>
                        {s < 3 && <div className={`w-12 h-1 rounded-full ${step > s ? 'bg-indigo-600' : 'bg-slate-800'}`}></div>}
                    </React.Fragment>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Panel: Configuration */}
                <div className="lg:col-span-8 space-y-8">
                    {step === 1 && (
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-8 animate-fade-in">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-black text-white italic uppercase tracking-tight flex items-center gap-3">
                                    <Users className="text-indigo-500" /> Selecione seu Ator IA
                                </h2>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-800 px-3 py-1 rounded-full">6 Atores Disponíveis</span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {AI_ACTORS.map((actor) => (
                                    <div 
                                        key={actor.id}
                                        onClick={() => setSelectedActor(actor)}
                                        className={`relative group cursor-pointer rounded-3xl overflow-hidden border-4 transition-all ${selectedActor.id === actor.id ? 'border-indigo-600 scale-[1.02] shadow-2xl' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                    >
                                        <img src={actor.image} alt={actor.name} className="w-full aspect-[3/4] object-cover" referrerPolicy="no-referrer" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-4">
                                            <p className="text-white font-black text-lg">{actor.name}</p>
                                            <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">{actor.style}</p>
                                            <div className="flex gap-2 mt-1">
                                                <span className="text-[8px] bg-white/10 text-white/60 px-1.5 py-0.5 rounded uppercase">{actor.age} anos</span>
                                            </div>
                                        </div>
                                        {selectedActor.id === actor.id && (
                                            <div className="absolute top-3 right-3 bg-indigo-600 text-white p-1.5 rounded-full shadow-lg">
                                                <CheckCircle2 size={16} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end">
                                <button 
                                    onClick={() => setStep(2)}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-10 py-5 rounded-3xl flex items-center gap-3 shadow-xl transition-all"
                                >
                                    Próximo Passo <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-8 animate-fade-in">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-black text-white italic uppercase tracking-tight flex items-center gap-3">
                                    <MessageSquare className="text-indigo-500" /> Roteiro e Voz
                                </h2>
                                <button onClick={() => setStep(1)} className="text-xs font-black text-slate-500 uppercase hover:text-white transition-all">Voltar para Atores</button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1 flex items-center gap-2">
                                            <Mic2 size={12} /> Voz do Narrador
                                        </label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {VOICES.map((voice) => (
                                                <div 
                                                    key={voice.id}
                                                    onClick={() => setSelectedVoice(voice)}
                                                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${selectedVoice.id === voice.id ? 'bg-indigo-600/10 border-indigo-600' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                                                >
                                                    <div>
                                                        <p className={`font-bold ${selectedVoice.id === voice.id ? 'text-white' : 'text-slate-300'}`}>{voice.name}</p>
                                                        <p className="text-[10px] text-slate-500 uppercase font-black">{voice.lang} • {voice.tone}</p>
                                                    </div>
                                                    {selectedVoice.id === voice.id ? <CheckCircle2 size={18} className="text-indigo-500" /> : <div className="w-4 h-4 rounded-full border border-slate-700"></div>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1 flex items-center gap-2">
                                            <Smile size={12} /> Emoção Predominante
                                        </label>
                                        <select 
                                            value={emotion}
                                            onChange={(e) => setEmotion(e.target.value)}
                                            className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4 text-white font-bold outline-none focus:border-indigo-600"
                                        >
                                            <option value="Enthusiastic">Entusiasmado (Vendas)</option>
                                            <option value="Professional">Profissional (Corporativo)</option>
                                            <option value="Empathetic">Empático (Depoimento)</option>
                                            <option value="Urgent">Urgente (Oferta Limitada)</option>
                                            <option value="Calm">Calmo (Tutorial)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Languages size={12} /> Roteiro do Anúncio
                                    </label>
                                    <textarea 
                                        value={script}
                                        onChange={(e) => setScript(e.target.value)}
                                        placeholder="Olá! Eu sou o Lucas e hoje vou te mostrar como escalar seus anúncios..."
                                        className="w-full bg-slate-950 border-2 border-slate-800 rounded-[2rem] p-6 text-white text-sm outline-none focus:border-indigo-600 h-64 resize-none font-medium leading-relaxed shadow-inner"
                                    />
                                    <div className="flex justify-between items-center px-2">
                                        <span className="text-[10px] text-slate-500 font-bold">{script.length} / 1000 caracteres</span>
                                        <button className="text-[10px] text-indigo-400 font-black uppercase hover:underline flex items-center gap-1">
                                            <Sparkles size={10} /> Sugerir com IA
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-800 flex justify-between items-center">
                                <div className="flex items-center gap-4 text-slate-500">
                                    <div className="flex items-center gap-1">
                                        <Clock size={14} />
                                        <span className="text-[10px] font-bold uppercase">Est. 2 min</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Globe size={14} />
                                        <span className="text-[10px] font-bold uppercase">HD 1080p</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleGenerate}
                                    disabled={loading || !script}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-12 py-6 rounded-3xl flex items-center gap-3 shadow-xl transition-all disabled:opacity-50 text-lg"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={24} /> : <Rocket size={24} />}
                                    {loading ? 'Processando Arcads...' : 'Gerar Vídeo com Ator'}
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && resultVideo && (
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-8 animate-fade-in">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-black text-white italic uppercase tracking-tight flex items-center gap-3">
                                    <Play className="text-indigo-500" /> Resultado Arcads AI
                                </h2>
                                <button onClick={() => setStep(2)} className="text-xs font-black text-slate-500 uppercase hover:text-white transition-all">Novo Roteiro</button>
                            </div>

                            <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden border-4 border-slate-800 shadow-2xl relative group">
                                <video src={resultVideo} controls autoPlay loop className="w-full h-full object-cover" />
                                <div className="absolute top-4 right-4 bg-indigo-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase shadow-lg border border-white/20">
                                    Gerado por Arcads AI v2.5
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button className="bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase text-xs flex items-center justify-center gap-3 shadow-lg hover:bg-indigo-500 transition-all">
                                    <Download size={18} /> Baixar Ativo
                                </button>
                                <button onClick={() => onNavigate?.(AppView.CREATE_CAMPAIGN)} className="bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase text-xs flex items-center justify-center gap-3 shadow-lg hover:bg-emerald-500 transition-all">
                                    <Plus size={18} /> Criar Campanha
                                </button>
                                <button className="bg-slate-800 text-slate-300 py-5 rounded-2xl font-black uppercase text-xs flex items-center justify-center gap-3 hover:text-white transition-all">
                                    <Copy size={18} /> Copiar Link
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel: Info & Stats */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl">
                        <h3 className="text-white font-black uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
                            <Cpu size={14} className="text-indigo-500" /> Status do Motor
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-500 font-bold uppercase">Sincronia Labial</span>
                                <span className="text-xs text-emerald-400 font-black uppercase">Ultra Preciso</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div className="w-[98%] h-full bg-emerald-500"></div>
                            </div>
                            
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-500 font-bold uppercase">Expressão Facial</span>
                                <span className="text-xs text-indigo-400 font-black uppercase">Neural v2</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div className="w-[95%] h-full bg-indigo-500"></div>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-500 font-bold uppercase">Latência de Render</span>
                                <span className="text-xs text-yellow-400 font-black uppercase">~45 Segundos</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-[2.5rem] shadow-xl">
                        <h3 className="text-indigo-400 font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                            <Sparkles size={14} /> Por que Arcads?
                        </h3>
                        <ul className="space-y-3">
                            {[
                                'Atores que parecem reais',
                                'Vozes sem sotaque robótico',
                                'Edição de cortes automática',
                                'Custo 90% menor que estúdio',
                                'Escala infinita de criativos'
                            ].map((text, i) => (
                                <li key={i} className="flex items-start gap-2 text-[11px] text-slate-400 font-medium">
                                    <CheckCircle2 size={12} className="text-indigo-500 mt-0.5 shrink-0" />
                                    {text}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl overflow-hidden relative">
                        <div className="absolute -right-4 -top-4 opacity-10">
                            <ShieldCheck size={120} />
                        </div>
                        <h3 className="text-white font-black uppercase tracking-widest text-xs mb-4">Segurança & Direitos</h3>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                            Todos os atores no Arcads Studio possuem licença comercial vitalícia para uso em anúncios pagos no Meta, Google e TikTok. Você detém 100% dos direitos sobre o conteúdo gerado.
                        </p>
                    </div>
                </div>
            </div>

            {/* Bottom Banner */}
            <div className="bg-gradient-to-r from-indigo-900/40 to-slate-900 border border-indigo-500/20 p-8 rounded-[3rem] flex items-center gap-6 shadow-2xl">
                <div className="p-4 bg-indigo-600 rounded-2xl text-white shadow-lg animate-bounce-slow">
                    <Rocket size={24} />
                </div>
                <div className="flex-1">
                    <h4 className="text-white font-black text-lg">Pronto para dominar o mercado?</h4>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">
                        Combine o Arcads Studio com o <b>CloudBot Autônomo</b> para testar centenas de variações de criativos automaticamente e encontrar o vencedor em tempo recorde.
                    </p>
                </div>
                <button 
                    onClick={() => onNavigate?.(AppView.CLOUDBOT_AGENT)}
                    className="bg-white text-slate-950 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-all shadow-xl"
                >
                    Ver CloudBot
                </button>
            </div>
        </div>
    );
};
