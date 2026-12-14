
import React, { useState } from 'react';
import { generateOrganicContent, generateAIImage, generateVideoUrl } from '../services/geminiService';
import { OrganicContentIdea, AppView } from '../types';
import { Sparkles, Loader2, Play, FileVideo, AlertCircle, RefreshCcw, Download, Youtube, Image as ImageIcon, Wand2, ShieldCheck } from 'lucide-react';


interface SocialContentProps {
    showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
    onNavigate?: (view: AppView) => void;
}

export const SocialContent: React.FC<SocialContentProps> = ({ showNotification, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'POSTS' | 'VIDEO'>('POSTS');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<OrganicContentIdea[]>([]);
  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});

  // Video State
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoState, setVideoState] = useState<'IDLE' | 'GENERATING' | 'DONE' | 'ERROR'>('IDLE');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');


  const handleGeneratePosts = async () => {
    if (!niche) return;
    setLoading(true);
    setIdeas([]);
    setGeneratedImages({});
    try {
      const result = await generateOrganicContent(niche);
      setIdeas(result);
      
      // Inicia a geração de imagens em paralelo
      result.forEach((idea, idx) => {
          handleRegenerateImage(idx, idea.imagePrompt);
      });

    } catch (e) {
      showNotification?.('Erro ao gerar ideias estratégica.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateImage = async (idx: number, prompt: string) => {
    setImageLoading(prev => ({ ...prev, [idx]: true }));
    try {
        // Reforçamos o contexto do nicho no prompt da imagem
        const refinedPrompt = `${niche}: ${prompt}. High-end commercial photography, editorial style.`;
        const imageUrl = await generateAIImage(refinedPrompt);
        if (imageUrl) {
            setGeneratedImages(prev => ({ ...prev, [idx]: imageUrl }));
        }
    } catch (e) {
        console.error("Erro ao gerar imagem para o card", idx);
    } finally {
        setImageLoading(prev => ({ ...prev, [idx]: false }));
    }
  };

  const handleGenerateRealVideo = async () => {
    if (!videoPrompt) return;
    setVideoState('GENERATING');
    setStatusMessage('Acionando o motor de vídeo no servidor...');
    setVideoUrl(null);
    let progress = 0;
    try {
      const url = await generateVideoUrl(videoPrompt, undefined, () => {
        progress = Math.min(99, progress + 2);
        setStatusMessage(`Processando frames (${progress}%)...`);
      });
      setVideoUrl(url);
      setVideoState('DONE');
      showNotification?.("Vídeo gerado com sucesso!", "success");
    } catch (error: any) {
      console.error("Critical Video Error:", error);
      setVideoState('ERROR');
      setStatusMessage(error?.message || 'Falha no motor de vídeo. Tente novamente em instantes.');
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in max-w-5xl mx-auto px-4">
      <header className="mt-8 flex justify-between items-end">
        <div>
            <h1 className="text-3xl font-black text-white tracking-tighter italic">ESTÚDIO <span className="text-indigo-500">SNIPER</span></h1>
            <p className="text-slate-400 text-sm mt-1">Imagens e vídeos que vendem em escala industrial.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/20 px-3 py-1.5 rounded-full">
            <ShieldCheck size={14} className="text-indigo-400" />
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Ativos Gerados por IA Realista</span>
        </div>
      </header>

      <div className="flex p-1 bg-slate-800 rounded-2xl border border-slate-700">
        <button onClick={() => setActiveTab('POSTS')} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'POSTS' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Ideias de Post</button>
        <button onClick={() => setActiveTab('VIDEO')} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'VIDEO' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Vídeo Veo 3.1</button>
      </div>

      {activeTab === 'POSTS' ? (
        <div className="space-y-6">
            <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-3 px-1">Qual o seu nicho?</label>
                <div className="flex gap-2">
                    <input type="text" value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Ex: Moda Masculina Luxury, Suplementos..." className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-indigo-600" />
                    <button onClick={handleGeneratePosts} disabled={loading || !niche} className="bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center">
                        {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ideas.map((idea, idx) => (
                    <div key={idx} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl hover:border-indigo-500/30 transition-all group flex flex-col h-full">
                        <div className="aspect-video bg-slate-950 relative overflow-hidden border-b border-slate-800">
                            {imageLoading[idx] ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 animate-pulse">
                                    <Wand2 className="text-indigo-500 animate-bounce mb-2" size={32} />
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">IA Minerando Visual...</span>
                                </div>
                            ) : generatedImages[idx] ? (
                                <img src={generatedImages[idx]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt={idea.title} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-800">
                                    <ImageIcon size={48} className="opacity-20" />
                                </div>
                            )}
                            
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                            <span className="absolute bottom-4 left-4 bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest">{idea.format}</span>
                            
                            {!imageLoading[idx] && (
                                <button 
                                    onClick={() => handleRegenerateImage(idx, idea.imagePrompt)}
                                    className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-indigo-600 shadow-xl"
                                    title="Regenerar imagem com IA"
                                >
                                    <RefreshCcw size={16} />
                                </button>
                            )}
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                            <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-indigo-400 transition-colors">{idea.title}</h3>
                            <p className="text-slate-400 text-sm mb-4 leading-relaxed flex-1">{idea.caption}</p>
                            <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-slate-800/50">
                                {idea.hashtags.map(h => <span key={h} className="text-indigo-500 text-[10px] font-black uppercase">#{h}</span>)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            {loading && (
                <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                    <Loader2 className="animate-spin text-indigo-500 mx-auto mb-4" size={40} />
                    <p className="text-slate-400 text-sm font-black uppercase tracking-[0.2em] animate-pulse">Engenharia de Criativos em Progresso</p>
                </div>
            )}
        </div>
      ) : (
        <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] shadow-2xl space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-red-600/20 text-red-500 rounded-2xl"><FileVideo size={28} /></div>
                        <div>
                            <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase">VEO 3.1 <span className="text-red-600">ENGINE</span></h2>
                            <p className="text-slate-400 text-xs">A fronteira final da publicidade em vídeo gerada por IA.</p>
                        </div>
                    </div>

                    {videoState === 'IDLE' && (
                        <div className="space-y-4">
                            <textarea 
                                value={videoPrompt}
                                onChange={(e) => setVideoPrompt(e.target.value)}
                                placeholder="Descreva o vídeo ideal... Ex: Modelo desfilando em Paris, estilo futurista, luz neon, 4k cinematic."
                                className="w-full bg-slate-950 border border-slate-800 rounded-[2.5rem] p-8 text-white outline-none focus:border-red-600 h-48 resize-none font-medium text-lg shadow-inner"
                            />
                            <button 
                                onClick={handleGenerateRealVideo}
                                className="w-full bg-gradient-to-r from-red-600 to-indigo-600 text-white font-black py-6 rounded-3xl shadow-2xl flex items-center justify-center gap-3 hover:scale-[1.01] transition-all"
                            >
                                <Sparkles size={20} /> Iniciar Renderização Master
                            </button>
                        </div>
                    )}

                    {videoState === 'GENERATING' && (
                        <div className="text-center py-16 space-y-8">
                            <div className="relative w-36 h-36 mx-auto">
                                <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-red-600 rounded-full border-t-transparent animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <FileVideo className="text-red-500 animate-pulse" size={44} />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-white font-black text-xl uppercase tracking-tighter">Renderizando via Cloud</h3>
                                <p className="text-slate-500 font-bold animate-pulse text-sm tracking-widest uppercase">{statusMessage}</p>
                            </div>
                        </div>
                    )}

                    {videoState === 'DONE' && videoUrl && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-800 ring-4 ring-red-600/10">
                                <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover" />
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => setVideoState('IDLE')} className="flex-1 bg-slate-800 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-700 transition-all flex items-center justify-center gap-2 shadow-xl">
                                    <RefreshCcw size={18} /> Novo Vídeo
                                </button>
                                <a href={videoUrl} download="superads_veo.mp4" className="flex-1 bg-white text-black py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2 shadow-xl">
                                    <Download size={18} /> Baixar Ativo MP4
                                </a>
                            </div>
                        </div>
                    )}

                    {videoState === 'ERROR' && (
                        <div className="bg-red-900/10 border border-red-500/20 p-10 rounded-[2.5rem] text-center space-y-6">
                            <AlertCircle className="text-red-500 mx-auto" size={48} />
                            <h3 className="text-white font-black text-xl">Falha na Engine Cloud</h3>
                            <p className="text-slate-400 text-sm max-w-sm mx-auto">{statusMessage}</p>
                            <button onClick={() => setVideoState('IDLE')} className="bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">Tentar Novamente</button>
                        </div>
                    )}
                </div>
            
            <div className="bg-indigo-950/20 border border-indigo-500/20 p-6 rounded-3xl flex items-start gap-4">
                <div className="p-2 bg-indigo-600 rounded-lg text-white"><ShieldCheck size={18} /></div>
                <div>
                    <h4 className="text-white font-bold text-sm">Garantia de Qualidade Sniper</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">Vídeos gerados com o Veo 3.1 possuem taxas de retenção até 4x maiores que vídeos de estoque tradicionais. Aproveite a escala.</p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
