
import React, { useState, useEffect } from 'react';
import { BlogPost, AppView } from '../types';
import { generateMarketNews } from '../services/geminiService';
import { Newspaper, Loader2, RefreshCcw, ArrowRight, TrendingUp, Trophy, Lightbulb, X, Calendar, Clock } from 'lucide-react';

interface BlogProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

const MOCK_NICHE = "Varejo de Moda Feminina";

export const Blog: React.FC<BlogProps> = ({ showNotification, onNavigate }) => {
  const [niche, setNiche] = useState(MOCK_NICHE);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const news = await generateMarketNews(niche);
      setPosts(news);
    } catch (e) {
      if (showNotification) showNotification('Erro ao buscar notícias.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleNicheChange = (e: React.FormEvent) => {
      e.preventDefault();
      fetchNews();
  }

  const getCategoryIcon = (cat: string) => {
      switch(cat) {
          case 'TENDÊNCIA': return <TrendingUp size={16} className="text-purple-400" />;
          case 'SUCESSO': return <Trophy size={16} className="text-yellow-400" />;
          default: return <Lightbulb size={16} className="text-green-400" />;
      }
  };

  const getCategoryColor = (cat: string) => {
      switch(cat) {
          case 'TENDÊNCIA': return 'bg-purple-900/30 text-purple-300 border-purple-500/30';
          case 'SUCESSO': return 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30';
          default: return 'bg-green-900/30 text-green-300 border-green-500/30';
      }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in relative h-full">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white mb-2">Notícias do Setor</h1>
           <p className="text-slate-400 text-sm">A IA monitora seu mercado para você não ficar para trás.</p>
        </div>
        
        <form onSubmit={handleNicheChange} className="flex gap-2">
            <input 
                type="text" 
                value={niche} 
                onChange={(e) => setNiche(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none w-full md:w-64"
                placeholder="Seu Nicho (ex: Delivery)"
            />
            <button 
                type="submit" 
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center"
            >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCcw size={18} />}
            </button>
        </form>
      </div>

      {loading && posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
              <Loader2 size={48} className="text-indigo-500 animate-spin mb-4" />
              <p className="text-slate-300 animate-pulse">Varrendo a internet em busca de tendências para {niche}...</p>
          </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, index) => (
                  <div 
                    key={index} 
                    onClick={() => setSelectedPost(post)}
                    className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden hover:border-indigo-500/50 transition-all cursor-pointer group flex flex-col h-full"
                  >
                      <div className="h-40 bg-slate-700 relative overflow-hidden">
                          <img 
                            src={`https://picsum.photos/seed/${post.title.length + index}/800/400`} 
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                          />
                          <div className={`absolute top-3 left-3 px-2 py-1 rounded text-[10px] font-bold border flex items-center gap-1.5 ${getCategoryColor(post.category)}`}>
                              {getCategoryIcon(post.category)}
                              {post.category}
                          </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                              <span className="flex items-center gap-1"><Calendar size={12}/> {post.date}</span>
                              <span className="flex items-center gap-1"><Clock size={12}/> {post.readTime}</span>
                          </div>
                          
                          <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-indigo-400 transition-colors">
                              {post.title}
                          </h3>
                          <p className="text-sm text-slate-400 line-clamp-3 mb-4 flex-1">
                              {post.summary}
                          </p>

                          <div className="flex items-center text-indigo-400 text-sm font-bold gap-1 mt-auto group-hover:gap-2 transition-all">
                              Ler artigo completo <ArrowRight size={16} />
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      )}

      {selectedPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl max-h-[90vh] rounded-2xl overflow-hidden flex flex-col relative shadow-2xl">
                  <button 
                    onClick={() => setSelectedPost(null)}
                    className="absolute top-4 right-4 z-10 bg-black/50 text-white p-2 rounded-full hover:bg-black/80 backdrop-blur transition-colors"
                  >
                      <X size={20} />
                  </button>

                  <div className="h-48 md:h-64 shrink-0 relative">
                      <img 
                         src={`https://picsum.photos/seed/${selectedPost.title.length}/800/400`} 
                         className="w-full h-full object-cover"
                         alt="Header"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                      <div className="absolute bottom-4 left-6 right-6">
                           <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold border mb-2 ${getCategoryColor(selectedPost.category)}`}>
                              {getCategoryIcon(selectedPost.category)}
                              {selectedPost.category}
                          </div>
                          <h2 className="text-2xl font-bold text-white leading-tight">{selectedPost.title}</h2>
                      </div>
                  </div>

                  <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                      <div className="prose prose-invert prose-sm max-w-none">
                          <p className="text-lg text-slate-300 font-medium mb-6 leading-relaxed">
                              {selectedPost.summary}
                          </p>
                          <div dangerouslySetInnerHTML={{ __html: selectedPost.content }} />
                          <div className="bg-indigo-900/20 p-4 rounded-xl border border-indigo-500/20 mt-8">
                              <h4 className="text-indigo-300 font-bold mb-2 flex items-center gap-2">
                                  <Lightbulb size={18} /> SuperAds Insight
                              </h4>
                              <p className="text-sm text-slate-400">
                                  Aplique esta tendência em suas campanhas agora. Vá para a tela de criação.
                              </p>
                              <button 
                                onClick={() => { setSelectedPost(null); onNavigate?.(AppView.CREATE_CAMPAIGN); }}
                                className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold"
                              >
                                Criar Campanha
                              </button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
