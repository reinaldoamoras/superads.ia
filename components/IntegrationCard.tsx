import React from 'react';
import { Platform } from '../types';
import { CheckCircle, PlusCircle, AlertCircle } from 'lucide-react';

interface IntegrationCardProps {
  platform: Platform;
  connected: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({ platform, connected, onToggle, icon }) => {
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border ${connected ? 'bg-indigo-900/20 border-indigo-500' : 'bg-slate-800 border-slate-700'}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${connected ? 'bg-indigo-600' : 'bg-slate-700'}`}>
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-white">{platform}</h3>
          <p className="text-xs text-slate-400">
            {connected ? 'Conectado e ativo' : 'Toque para conectar'}
          </p>
        </div>
      </div>
      <button 
        onClick={onToggle}
        className={`p-2 rounded-full transition-colors ${connected ? 'text-green-400 hover:text-green-300' : 'text-indigo-400 hover:text-indigo-300'}`}
      >
        {connected ? <CheckCircle size={24} /> : <PlusCircle size={24} />}
      </button>
    </div>
  );
};