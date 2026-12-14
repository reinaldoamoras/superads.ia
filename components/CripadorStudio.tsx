
// @ts-nocheck
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { reverseEngineerViralScript, analyzeSketchAd, generateAIImage } from '../services/geminiService';
import { 
    Movie, Sparkles, Wand2, UploadCloud, 
    FileVideo, Download, Play, RefreshCcw, 
    MessageSquare, Target, CheckCircle2, 
    Loader2, AlertCircle, Video, Image as ImageIcon,
    History, Zap, Film, Cpu, Send, Rocket, PlusCircle, ShieldCheck,
    ToggleLeft, ToggleRight, Info
} from 'lucide-react';
import { AppView } from '../types';

interface CripadorStudioProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

export const CripadorStudio: React.FC<CripadorStudioProps> = ({ showNotification, onNavigate }) => {
    const [activeTool, setActiveTool] = useState<'VIRAL_ENGINE' | 'SKETCH_AD'>('VIRAL_ENGINE');
    const [genMode, setGenMode] = useState<'VIDEO_PRO' | 'IMAGE_FREE'>('IMAGE_FREE');
    const [loading, setLoading] = useState(false);

    // Viral Engine State
    const [transcript, setTranscript] = useState('');
    const [targetTheme, setTargetTheme] = useState('');
    const [reverseResult, setReverseResult] = useState<any>(null);

    // Sketch Ad State
    const [sketchBase64, setSketchBase64] = useState<string | null>(null);
    const [sketchAnalysis, setSketchAnalysis] = useState<any>(null);
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState('');

    const handleReverseEngineer = async () => {
        if (!transcript || !targetTheme) return;
        setLoading(true);
        try {
            const result = await reverseEngineerViralScript(transcript, targetTheme);
            setReverseResult(result);
            showNotification?.("Engenharia Reversa concluída!", "success");
        } catch (e) {
            showNotification?.("Erro ao analisar roteiro.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleSketchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setSketchBase64(reader.result as string);
                handleAnalyzeSketch(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAnalyzeSketch = async (base64: string) => {
        setLoading(true);
        setStatusMessage("IA Escaneando rascunho...");
        try {
            const cleanBase64 = base64.split(',')[1];
            const analysis = await analyzeSketchAd(cleanBase64);
            setSketchAnalysis(analysis);
            showNotification?.("Rascunho interpretado!", "success");
        } catch (e) {
            showNotification?.("Erro ao analisar imagem.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateVisual = async () => {
        if (!sketchAnalysis || !sketchBase64) return;
        setLoading(true);
        setResultUrl(null);

        if (genMode === 'VIDEO_PRO') {
            setStatusMessage("Acionando Veo 3.1 para renderização...");
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const cleanImageBase64 = sketchBase64.split(',')[1];
                let operation = await ai.models.generateVideos({
                    model: 'veo-3.1-fast-generate-preview',
                    prompt: sketchAnalysis.videoGenerationPrompt,
                    image: { imageBytes: cleanImageBase64, mimeType: 'image/jpeg' },
                    config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' }
                });
                while (!operation.done) {
                    await new Promise(resolve => setTimeout(resolve, 10000));
                    operation = await ai.operations.getVideosOperation({ operation: operation });
                    setStatusMessage("Processando frames cinematográficos...");
                }
                const downloadUri = operation.response?.generatedVideos?.[0]?.video?.uri;
                const response = await fetch(`${downloadUri}&key=${process.env.API_KEY}`);
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setResultUrl(url);
                localStorage.setItem('superads_last_ai_video', url);
                showNotification?.("Vídeo gerado com sucesso!", "success");
            } catch (e) {
                showNotification?.("Erro no motor Veo. Verifique sua Billing Key.", "error");
            }
        } else {
            setStatusMessage("IA gerando criativo estático de alta conversão...");
            try {
                const imageUrl = await generateAIImage(sketchAnalysis.videoGenerationPrompt);
                if (imageUrl) {
                    setResultUrl(imageUrl);
                    localStorage.setItem('superads_last_ai_video', imageUrl);
                    showNotification?.("Imagem de alta performance gerada!", "success");
                }
            } catch (e) {
                showNotification?.("Erro na geração de imagem.", "error");
            }
        }
        setLoading(false);
    };

    const sendToCampaign = () => {
        showNotification?.("Enviando ativo e roteiro para o Gestor de Campanhas...", "info");
        setTimeout(() => onNavigate?.(AppView.CREATE_CAMPAIGN), 1000);
    };

    const sendToLaunch = () => {
        showNotification?.("Publicando Ativo no Launch Center Global...", "success");
        setTimeout(() => onNavigate?.(AppView.LAUNCH_CENTER), 1000);
    };

    return (
        <div className="space-y-6 pb-20 animate-fade-in max-w-6xl mx-auto px-4">
            <header className="flex justify-between items-end mt-10">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter italic">CRIPADOR <span className="text-orange-500">STUDIO</span></h1>
                    <p className="text-slate-400 text-sm mt-2">Engenharia Reversa e Produção de Conteúdo Viral 24/7.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => onNavigate?.(AppView.DASHBOARD)}
                        className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all"
                    >
                        <RefreshCcw size={20} />
                    </button>
                    <div className="bg-orange-600/10 border border-orange-500/20 px-4 py-2 rounded-full flex items-center gap-3">
                        <Film className="text-orange-400 animate-pulse" size={18} />
                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em]">Viral Engine v5.0</span>
                    </div>
                </div>
            </header>

            <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl">
                <button 
                    onClick={() => setActiveTool('VIRAL_ENGINE')}
                    className={`flex-1 py-4 rounded-[2rem] text-xs font-black uppercase tracking-widest transition-all ${activeTool === 'VIRAL_ENGINE' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'text-slate-400 hover:text-white'}`}
                >
                    Reverse Viral Engine
                </button>
                <button 
                    onClick={() => setActiveTool('SKETCH_AD')}
                    className={`flex-1 py-4 rounded-[2rem] text-xs font-black uppercase tracking-widest transition-all ${activeTool === 'SKETCH_AD' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'text-slate-400 hover:text-white'}`}
                >
                    Sketch-to-Ad
                </button>
            </div>

            {activeTool === 'SKETCH_AD' && (
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-3xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${genMode === 'IMAGE_FREE' ? 'bg-emerald-600' : 'bg-indigo-600'} text-white shadow-lg`}>
                            {genMode === 'IMAGE_FREE' ? <ImageIcon size={20} /> : <Video size={20} />}
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm">{genMode === 'IMAGE_FREE' ? 'Modo Estático (Grátis)' : 'Modo Cinema (Pago)'}</p>
                            <p className="text-slate-500 text-[10px] uppercase tracking-widest">{genMode === 'IMAGE_FREE' ? 'Gemini 2.5 Flash Image - Alta Qualidade' : 'Veo 3.1 - Vídeo Profissional'}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setGenMode(genMode === 'IMAGE_FREE' ? 'VIDEO_PRO' : 'IMAGE_FREE')}
                        className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-indigo-400 flex items-center gap-2 transition-all"
                    >
                        Trocar para {genMode === 'IMAGE_FREE' ? 'Vídeo' : 'Imagem'} <RefreshCcw size={12} />
                    </button>
                </div>
            )}

            {activeTool === 'VIRAL_ENGINE' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-6">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Transcrição do Vídeo Viral</label>
                            <textarea 
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                placeholder="Cole aqui o que o criador fala no vídeo (Legendas)..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-[2rem] p-6 text-white text-sm outline-none focus:border-orange-600 h-48 resize-none font-medium leading-relaxed shadow-inner"
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Seu Novo Tema</label>
                            <input 
                                value={targetTheme}
                                onChange={(e) => setTargetTheme(e.target.value)}
                                placeholder="Ex: Venda de cursos de culinária..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-white outline-none focus:border-orange-600 font-bold"
                            />
                        </div>
                        <button 
                            onClick={handleReverseEngineer}
                            disabled={loading}
                            className="w-full bg-orange-600 text-white font-black py-6 rounded-[2rem] shadow-xl hover:bg-orange-500 transition-all flex items-center justify-center gap-3 text-lg"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <RefreshCcw size={20} />}
                            {loading ? 'Analisando Estrutura Viral...' : 'Hackear Estrutura & Criar Roteiro'}
                        </button>
                    </div>

                    <div className="space-y-6">
                        {reverseResult ? (
                            <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl h-full animate-fade-in flex flex-col">
                                <h3 className="text-white font-black text-xl mb-6 flex items-center gap-3">
                                    <Target className="text-orange-500" /> Roteiro Snipe Replicado
                                </h3>
                                
                                <div className="space-y-4 flex-1">
                                    <div className="bg-orange-950/20 border border-orange-500/20 p-4 rounded-2xl">
                                        <h4 className="text-[10px] font-black text-orange-400 uppercase mb-2">Análise da Estrutura</h4>
                                        <p className="text-xs text-orange-100 italic">{reverseResult.originalStructureAnalysis}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">HOOK (0-3s)</span>
                                            <p className="text-sm text-white font-bold mt-1">"{reverseResult.newScript.hook}"</p>
                                        </div>
                                        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">RETENTION</span>
                                            <p className="text-sm text-slate-300 mt-1">"{reverseResult.newScript.retentionPart}"</p>
                                        </div>
                                        <div className="p-4 bg-indigo-600/10 rounded-2xl border border-indigo-500/30">
                                            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">CALL TO ACTION</span>
                                            <p className="text-sm text-indigo-200 font-black mt-1">"{reverseResult.newScript.cta}"</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-6 border-t border-slate-800 flex gap-3">
                                    <button onClick={sendToCampaign} className="flex-1 bg-white text-slate-950 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                                        <PlusCircle size={16} /> Criar Campanha
                                    </button>
                                    <button onClick={() => onNavigate?.(AppView.SALES_FLOW)} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                                        <MessageSquare size={16} /> Ir para Zap IA
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-[3rem] flex flex-col items-center justify-center p-12 text-center text-slate-600">
                                <MessageSquare size={48} className="mb-4 opacity-20" />
                                <p className="text-sm font-black uppercase tracking-widest">Aguardando Input de Roteiro</p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-8">
                        <div className="relative aspect-video bg-slate-950 rounded-[2.5rem] border-2 border-dashed border-slate-800 group overflow-hidden flex items-center justify-center">
                            {sketchBase64 ? (
                                <img src={sketchBase64} className="w-full h-full object-cover opacity-60" />
                            ) : (
                                <div className="text-center">
                                    <UploadCloud size={48} className="text-slate-700 mx-auto mb-4" />
                                    <p className="text-sm font-bold text-slate-500 uppercase">Suba o Rascunho do Ator + Produto</p>
                                </div>
                            )}
                            <input type="file" onChange={handleSketchUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>

                        {sketchAnalysis && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="bg-indigo-950/20 border border-indigo-500/20 p-6 rounded-2xl relative overflow-hidden">
                                    <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-indigo-600/20 px-2 py-1 rounded-full border border-indigo-400/20">
                                        <ShieldCheck size={10} className="text-indigo-400" />
                                        <span className="text-[8px] font-black text-indigo-400 uppercase">Seguro para Anúncios</span>
                                    </div>
                                    <h4 className="text-[10px] font-black text-indigo-400 uppercase mb-4 tracking-widest">Vision Script Scan</h4>
                                    <div className="space-y-3">
                                        <p className="text-sm text-white leading-relaxed italic">"{sketchAnalysis.script.hook}"</p>
                                        <p className="text-sm text-slate-400 leading-relaxed">"{sketchAnalysis.script.body}"</p>
                                        <p className="text-xs text-indigo-300 font-black uppercase tracking-widest">{sketchAnalysis.script.cta}</p>
                                    </div>
                                </div>

                                <button 
                                    onClick={handleGenerateVisual}
                                    disabled={loading}
                                    className={`w-full ${genMode === 'IMAGE_FREE' ? 'bg-emerald-600' : 'bg-gradient-to-r from-orange-600 to-indigo-600'} text-white font-black py-6 rounded-[2rem] shadow-xl flex items-center justify-center gap-3 text-lg transition-all`}
                                >
                                    {loading ? <Loader2 className="animate-spin" /> : (genMode === 'IMAGE_FREE' ? <ImageIcon size={20} /> : <Video size={20} />)}
                                    {loading ? statusMessage : (genMode === 'IMAGE_FREE' ? 'Gerar Criativo Estático IA' : 'Transformar em Vídeo Veo')}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-[3rem] p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
                        {resultUrl ? (
                            <div className="space-y-6 w-full animate-fade-in">
                                {resultUrl.includes('blob:') ? (
                                    <video src={resultUrl} controls autoPlay loop className="w-full rounded-[2.5rem] shadow-2xl border-4 border-slate-900 aspect-video object-cover" />
                                ) : (
                                    <img src={resultUrl} className="w-full rounded-[2.5rem] shadow-2xl border-4 border-slate-900 aspect-video object-cover" />
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <button onClick={sendToLaunch} className="bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 shadow-lg hover:bg-indigo-500 transition-all">
                                        <Rocket size={16} /> Publicar Direto
                                    </button>
                                    <button onClick={sendToCampaign} className="bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 shadow-lg hover:bg-emerald-500 transition-all">
                                        <Zap size={16} /> Gerar Anúncio IA
                                    </button>
                                    <button onClick={() => setResultUrl(null)} className="col-span-2 bg-slate-800 text-slate-400 py-4 rounded-2xl font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:text-white transition-all">
                                        <RefreshCcw size={14} /> Refazer Criativo
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center space-y-6">
                                <div className="w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center mx-auto border-4 border-slate-800">
                                    <Play className="text-slate-800 fill-slate-800" size={48} />
                                </div>
                                <p className="text-slate-600 font-black uppercase tracking-[0.3em] text-xs">Preview do Anúncio Final</p>
                                <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex items-start gap-3 max-w-xs mx-auto">
                                    <Info size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                                    <p className="text-[10px] text-slate-500 leading-normal text-left">
                                        <b>Dica:</b> O modo estático (grátis) usa o Gemini 2.5 Flash para criar imagens de produto perfeitas para carrosséis do Instagram.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="bg-orange-600/10 border border-orange-500/20 p-8 rounded-[3rem] flex items-start gap-6 shadow-xl">
                <div className="p-4 bg-orange-600 rounded-2xl text-white shadow-lg"><Sparkles size={24} /></div>
                <div className="flex-1">
                    <h4 className="text-white font-black text-lg">Ecossistema Conectado</h4>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">
                        O conteúdo gerado aqui flui automaticamente para o seu dashboard de campanhas. 
                        <b> Dica:</b> Para vídeos com atores reais e vozes nativas, experimente o <button onClick={() => onNavigate?.(AppView.ARCADS_STUDIO)} className="text-orange-500 font-black hover:underline">Arcads Studio</button>.
                    </p>
                </div>
                <button onClick={() => onNavigate?.(AppView.INTEGRATIONS)} className="bg-slate-800 p-3 rounded-xl text-slate-400 hover:text-white self-center">
                    <Send size={20} />
                </button>
            </div>
        </div>
    );
};
