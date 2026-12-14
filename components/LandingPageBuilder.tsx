// @ts-nocheck
import React, { useState } from 'react';
import { generateLandingPageCode } from '../services/geminiService';
import { LayoutTemplate, Loader2, Sparkles, Smartphone, Monitor, Globe, ChevronRight, UploadCloud, Plus, X, Image as ImageIcon, FileVideo, Check, Copy, ExternalLink, Rocket, ArrowLeft, Globe2, Link2 } from 'lucide-react';
import { AppView } from '../types';

interface LandingPageBuilderProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

export const LandingPageBuilder: React.FC<LandingPageBuilderProps> = ({ showNotification, onNavigate }) => {
  const [product, setProduct] = useState('');
  const [offer, setOffer] = useState('');
  const [loading, setLoading] = useState(false);
  const [htmlCode, setHtmlCode] = useState<string>('');
  const [viewMode, setViewMode] = useState<'MOBILE' | 'DESKTOP'>('MOBILE');
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('meunegocio.com.br');

  const handleGenerate = async () => {
    if (!product || !offer) return;
    setLoading(true);
    setPublishedUrl(null);
    setSlug(product.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    
    try {
        let code = await generateLandingPageCode(product, offer);
        setHtmlCode(code);
    } catch (e) {
        if(showNotification) showNotification('Erro ao gerar página.', 'error');
    } finally {
        setLoading(false);
    }
  };

  const handlePublish = () => {
      setPublishing(true);
      setTimeout(() => {
          const mockUrl = `https://${selectedDomain}/${slug}`;
          setPublishedUrl(mockUrl);
          setPublishing(false);
          if(showNotification) showNotification('Landing Page publicada no seu domínio!', 'success');
      }, 2000);
  };

  return (
    <div className="h-full flex flex-col relative animate-fade-in">
      {!htmlCode ? (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white mb-2">SuperLanding IA</h1>
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Nome do Produto</label>
                    <input 
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mt-1 outline-none focus:border-indigo-500"
                        placeholder="Ex: Tênis Ultra Max"
                        value={product}
                        onChange={(e) => setProduct(e.target.value)}
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Oferta de Conversão</label>
                    <input 
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mt-1 outline-none focus:border-indigo-500"
                        placeholder="Ex: Frete Grátis + 30% OFF hoje"
                        value={offer}
                        onChange={(e) => setOffer(e.target.value)}
                    />
                </div>
                <button 
                    onClick={handleGenerate}
                    disabled={loading || !product}
                    className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 mt-4 hover:bg-indigo-500 transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    {loading ? 'IA Gerando Landing Page...' : 'Criar Site de Alta Conversão'}
                </button>
            </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-4">
                <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button onClick={() => setViewMode('MOBILE')} className={`p-2 rounded ${viewMode === 'MOBILE' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}><Smartphone size={18} /></button>
                    <button onClick={() => setViewMode('DESKTOP')} className={`p-2 rounded ${viewMode === 'DESKTOP' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}><Monitor size={18} /></button>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setHtmlCode('')} className="text-slate-400 text-sm hover:text-white px-3 py-2">Voltar</button>
                    <button 
                        onClick={handlePublish}
                        disabled={publishing}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-green-500 transition-all shadow-lg shadow-green-900/20"
                    >
                        {publishing ? <Loader2 className="animate-spin" size={16} /> : <Rocket size={16} />}
                        {publishing ? 'Publicando...' : 'Publicar Agora'}
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden flex justify-center items-center p-4">
                <div className={`transition-all duration-500 h-full bg-white shadow-2xl overflow-hidden ${viewMode === 'MOBILE' ? 'w-full max-w-[375px] rounded-[2rem] border-8 border-slate-800' : 'w-full rounded-lg'}`}>
                    <iframe srcDoc={htmlCode} className="w-full h-full border-0" title="Preview" />
                </div>
            </div>
        </div>
      )}

      {/* Publish Modal */}
      {publishedUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-8 shadow-2xl text-center">
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/20">
                      <CheckCircle2 size={40} className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Página Publicada!</h2>
                  <p className="text-slate-400 text-sm mb-6">Seu site já está disponível para receber tráfego.</p>
                  
                  <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-6 text-left">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe2 size={14} className="text-indigo-400" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">URL do Seu Negócio</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <code className="text-indigo-300 text-sm truncate">{publishedUrl}</code>
                        <button onClick={() => {navigator.clipboard.writeText(publishedUrl); showNotification?.('Copiado!', 'success');}} className="text-slate-500 hover:text-white"><Copy size={16} /></button>
                      </div>
                  </div>

                  <div className="flex gap-3">
                      <button onClick={() => setPublishedUrl(null)} className="flex-1 py-3 text-slate-400 font-bold hover:text-white transition-colors">Fechar</button>
                      <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-500 shadow-lg flex items-center justify-center gap-2">
                        Ver ao Vivo <ExternalLink size={18} />
                      </a>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
