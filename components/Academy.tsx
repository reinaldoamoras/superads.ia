
import React from 'react';
import { AcademyLesson, AppView } from '../types';
import { PlayCircle, BookOpen, Trophy, Star } from 'lucide-react';

interface AcademyProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

const LESSONS: AcademyLesson[] = [
  { id: 1, title: 'Como começar com R$ 10/dia?', duration: '2 min', category: 'INICIANTE', thumbnail: 'https://picsum.photos/seed/money/300/200' },
  { id: 2, title: 'Atendendo clientes no WhatsApp', duration: '4 min', category: 'VENDAS', thumbnail: 'https://picsum.photos/seed/whatsapp/300/200' },
  { id: 3, title: 'Foto de produto que vende', duration: '3 min', category: 'CRIATIVO', thumbnail: 'https://picsum.photos/seed/photo/300/200' },
  { id: 4, title: 'O que é Pixel e por que você precisa', duration: '5 min', category: 'INICIANTE', thumbnail: 'https://picsum.photos/seed/tech/300/200' },
  { id: 5, title: 'Dobrando vendas com Promoções', duration: '3 min', category: 'VENDAS', thumbnail: 'https://picsum.photos/seed/sales/300/200' },
];

export const Academy: React.FC<AcademyProps> = ({ showNotification, onNavigate }) => {
  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">SuperAds Academy 🎓</h1>
        <p className="text-slate-400 text-sm">Aprenda a vender mais em vídeos de 3 minutos.</p>
      </div>

      {/* Hero Lesson */}
      <div 
        onClick={() => showNotification?.("Carregando aula masterclass...", "info")}
        className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg group cursor-pointer hover:scale-[1.02] transition-transform"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10"></div>
        <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold mb-2 inline-block">AULA DO DIA</span>
        <h2 className="text-xl font-bold mb-2 w-3/4">O Segredo das Grandes Marcas para Pequenos Negócios</h2>
        <div className="flex items-center gap-2 text-sm opacity-90">
            <PlayCircle size={16} /> Assistir agora (4:20)
        </div>
      </div>

      {/* Progress */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg">
                <Trophy size={20} />
            </div>
            <div>
                <p className="text-sm font-bold text-white">Seu Progresso</p>
                <p className="text-xs text-slate-400">120 pontos acumulados</p>
            </div>
         </div>
         <div className="text-right">
             <span className="text-2xl font-bold text-white">20%</span>
         </div>
      </div>

      {/* Lessons List */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3">Aulas Rápidas</h3>
        <div className="space-y-4">
            {LESSONS.map((lesson) => (
                <div 
                    key={lesson.id} 
                    onClick={() => showNotification?.(`Abrindo: ${lesson.title}`, "info")}
                    className="flex gap-4 p-3 bg-slate-900 rounded-xl border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-colors group"
                >
                    <div className="relative w-24 h-16 rounded-lg overflow-hidden shrink-0">
                        <img src={lesson.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={lesson.title} />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <PlayCircle className="text-white opacity-80" size={20} />
                        </div>
                    </div>
                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-bold px-1.5 rounded ${
                                lesson.category === 'INICIANTE' ? 'bg-green-900 text-green-300' :
                                lesson.category === 'VENDAS' ? 'bg-blue-900 text-blue-300' :
                                'bg-pink-900 text-pink-300'
                            }`}>
                                {lesson.category}
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1"><ClockIcon /> {lesson.duration}</span>
                        </div>
                        <h4 className="text-sm font-medium text-white leading-tight group-hover:text-indigo-400 transition-colors">{lesson.title}</h4>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const ClockIcon = () => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
