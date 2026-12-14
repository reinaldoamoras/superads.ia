
import React, { useState } from 'react';
import { SocialPost, PostAnalysis, AppView } from '../types';
import { analyzePostSafety } from '../services/geminiService';
import { ShieldAlert, CheckCircle2, Trash2, Loader2, RefreshCw } from 'lucide-react';

interface OptimizationProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

// Mock data to simulate fetching from connected social networks
const MOCK_POSTS: SocialPost[] = [
  { id: 1, platform: 'Instagram', date: '2023-10-15', content: 'Promoção imperdível! Compre agora nosso tênis de corrida com 50% de desconto.' },
  { id: 2, platform: 'Facebook', date: '2021-05-20', content: 'Odeio segundas-feiras... cliente chato hoje. #badvibes' },
  { id: 3, platform: 'TikTok', date: '2023-11-01', content: 'Bastidores da nossa nova coleção. Fiquem ligados!' },
  { id: 4, platform: 'Instagram', date: '2020-03-10', content: 'Galera, hoje não abriremos. Ressaca brava de ontem kkkk' },
  { id: 5, platform: 'LinkedIn', date: '2023-12-05', content: 'Infelizmente nossa equipe de vendas não bateu a meta. Vergonhoso.' },
];

export const Optimization: React.FC<OptimizationProps> = ({ showNotification, onNavigate }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<PostAnalysis[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>(MOCK_POSTS);

  const handleAudit = async () => {
    setAnalyzing(true);
    try {
      const analysis = await analyzePostSafety(posts);
      setResults(analysis);
      if (showNotification) showNotification('Auditoria concluída com sucesso!', 'success');
    } catch (e) {
      if (showNotification) showNotification('Erro na auditoria.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = (id: number) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    setResults(prev => prev.filter(r => r.postId !== id));
    if (showNotification) showNotification('Conteúdo removido da rede social.', 'success');
  };

  const flaggedCount = results.filter(r => r.suggestion === 'EXCLUIR').length;

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Auditoria & Segurança</h1>
        <p className="text-slate-400 text-sm">
          Detecte automaticamente postagens antigas ou inadequadas que podem prejudicar sua marca.
        </p>
      </div>

      {!results.length && !analyzing && (
        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} className="text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Auditoria de Conteúdo</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Nossa IA irá varrer suas redes conectadas em busca de conteúdo não profissional.
          </p>
          <button 
            onClick={handleAudit}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-900/20"
          >
            Iniciar Análise com IA
          </button>
        </div>
      )}

      {analyzing && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 size={48} className="text-indigo-500 animate-spin" />
          <p className="text-slate-300 font-medium animate-pulse">A IA está analisando suas postagens...</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${flaggedCount > 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                {flaggedCount > 0 ? <ShieldAlert size={24} /> : <CheckCircle2 size={24} />}
              </div>
              <div>
                <h3 className="font-bold text-white">
                  {flaggedCount > 0 ? `${flaggedCount} Problemas Encontrados` : 'Tudo limpo!'}
                </h3>
                <p className="text-xs text-slate-400">Análise concluída</p>
              </div>
            </div>
            <button onClick={handleAudit} className="p-2 hover:bg-slate-700 rounded-full text-slate-400">
              <RefreshCw size={20} />
            </button>
          </div>

          <div className="space-y-4">
            {results.map((result) => {
              const post = posts.find(p => p.id === result.postId);
              if (!post) return null;

              if (result.suggestion === 'MANTER') return null;

              return (
                <div key={result.postId} className="bg-slate-800 rounded-xl p-4 border border-red-900/30 group hover:border-red-500/50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${
                      post.platform === 'Instagram' ? 'bg-pink-900 text-pink-200' :
                      post.platform === 'Facebook' ? 'bg-blue-900 text-blue-200' :
                      post.platform === 'LinkedIn' ? 'bg-blue-800 text-blue-100' :
                      'bg-black text-white'
                    }`}>
                      {post.platform}
                    </span>
                    <span className="text-xs text-slate-500">{post.date}</span>
                  </div>
                  
                  <p className="text-white text-sm mb-3 italic">"{post.content}"</p>
                  
                  <div className="bg-red-500/10 p-3 rounded-lg mb-3">
                    <p className="text-xs text-red-300 flex gap-2">
                      <ShieldAlert size={14} className="shrink-0 mt-0.5" />
                      {result.reason}
                    </p>
                  </div>

                  <button 
                    onClick={() => handleDelete(post.id)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600/10 text-red-400 text-sm font-medium hover:bg-red-600 hover:text-white transition-all"
                  >
                    <Trash2 size={16} />
                    Remover Postagem
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
