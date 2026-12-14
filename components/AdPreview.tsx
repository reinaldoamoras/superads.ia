
import React from 'react';
import { AdCreative } from '../types';
import { Heart, MessageCircle, Share2, MoreHorizontal, Play, ExternalLink } from 'lucide-react';

interface AdPreviewProps {
  creative: AdCreative;
  productName: string;
  idx: number;
  customMediaUrl?: string;
  customMediaType?: 'image' | 'video';
}

export const AdPreview: React.FC<AdPreviewProps> = ({ creative, productName, idx, customMediaUrl, customMediaType }) => {
  // Determine if it is video based on prop OR creative format
  const isVideo = customMediaType === 'video' || (!customMediaUrl && creative.format === 'VIDEO');

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden max-w-sm mx-auto shadow-lg mb-6">
      {/* Social Header Mock */}
      <div className="flex items-center justify-between p-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
            {productName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold text-white">{productName}</p>
            <p className="text-[10px] text-slate-400">Patrocinado</p>
          </div>
        </div>
        <MoreHorizontal size={16} className="text-slate-400" />
      </div>

      {/* Media Mock */}
      <div className="relative aspect-square bg-slate-800 group cursor-pointer overflow-hidden">
        {customMediaUrl ? (
            customMediaType === 'video' ? (
                <video 
                    src={customMediaUrl} 
                    className="w-full h-full object-cover" 
                    autoPlay 
                    muted 
                    loop 
                    playsInline
                />
            ) : (
                <img 
                    src={customMediaUrl} 
                    alt="User Uploaded Visual" 
                    className="w-full h-full object-cover"
                />
            )
        ) : (
            <img 
                src={`https://picsum.photos/seed/${idx + productName.length + 50}/800/800`} 
                alt="Ad Visual" 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
        )}

        {/* Play Icon Overlay (if video but not user uploaded video playing inline) */}
        {isVideo && !customMediaUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
              <Play size={24} className="text-white fill-white ml-1" />
            </div>
          </div>
        )}
        
        {/* Call to Action Overlay Button */}
        <div className="absolute bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur p-3 flex justify-between items-center border-t border-slate-800">
             <span className="text-xs font-bold text-white uppercase">{creative.callToAction}</span>
             <ExternalLink size={14} className="text-indigo-400" />
        </div>
      </div>

      {/* Engagement Mock */}
      <div className="p-3">
        <div className="flex gap-4 mb-2">
          <Heart size={20} className="text-slate-400 hover:text-red-500 cursor-pointer" />
          <MessageCircle size={20} className="text-slate-400 hover:text-white cursor-pointer" />
          <Share2 size={20} className="text-slate-400 hover:text-white cursor-pointer" />
        </div>
        
        {/* Caption */}
        <div className="text-sm text-slate-200">
          <span className="font-semibold mr-2">{productName}</span>
          {creative.body}
        </div>
        
        {/* Headline / Primary Text */}
        <div className="mt-2 p-2 bg-slate-800 rounded text-xs text-indigo-300 font-medium border border-slate-700/50">
           💡 {creative.headline}
        </div>
      </div>
    </div>
  );
};
