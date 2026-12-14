import React, { useState } from 'react';
import { Rocket, Lock, Mail, Loader2, ArrowRight, AlertCircle, Copy, BarChart3, Globe2 } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    setLoading(true);
    // Simulate API delay and validation
    setTimeout(() => {
      setLoading(false);
      if (email === 'admin@superads.ai' && password === '123456') {
        onLogin();
      } else {
        setError('Credenciais inválidas.');
      }
    }, 1500);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      {/* Background Decoration - More sophisticated */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-900 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-900 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-sm space-y-8 animate-fade-in relative z-10">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/30 mb-6">
            <Rocket className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">SuperAds<span className="text-indigo-400">IA</span></h1>
          <p className="text-slate-400 font-medium text-lg">Performance Enterprise.<br/>Simplicidade de App.</p>
        </div>

        {/* Value Props - Scalability Focus */}
        <div className="grid grid-cols-2 gap-3 text-xs text-slate-400">
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex flex-col items-center justify-center gap-1 text-center backdrop-blur-sm">
                <Globe2 size={18} className="text-indigo-400 mb-1"/> 
                <span>Escala Global</span>
            </div>
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex flex-col items-center justify-center gap-1 text-center backdrop-blur-sm">
                <BarChart3 size={18} className="text-blue-400 mb-1"/> 
                <span>Dados em Tempo Real</span>
            </div>
        </div>

        {/* Demo Credentials Box */}
        <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-5 text-sm relative overflow-hidden group hover:border-indigo-500/50 transition-colors backdrop-blur-sm">
          <p className="text-slate-300 font-semibold mb-3 text-xs uppercase tracking-wider flex justify-between items-center">
              Acesso Corporativo (Demo)
              <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-bold">Online</span>
          </p>
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-slate-950/50 p-2.5 rounded border border-slate-800/50 hover:border-slate-700 transition-colors">
                <code className="text-slate-300 text-xs font-mono">admin@superads.ai</code>
                <button onClick={() => copyToClipboard('admin@superads.ai')} className="text-slate-500 hover:text-white transition-colors" title="Copiar"><Copy size={14}/></button>
            </div>
             <div className="flex justify-between items-center bg-slate-950/50 p-2.5 rounded border border-slate-800/50 hover:border-slate-700 transition-colors">
                <code className="text-slate-300 text-xs font-mono">123456</code>
                <button onClick={() => copyToClipboard('123456')} className="text-slate-500 hover:text-white transition-colors" title="Copiar"><Copy size={14}/></button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
              <input 
                type="email" 
                placeholder="E-mail corporativo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3.5 pl-12 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
              <input 
                type="password" 
                placeholder="Senha de acesso"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3.5 pl-12 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/10 p-3 rounded-lg border border-red-900/30">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                Entrar na Plataforma
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="space-y-4 pt-4 border-t border-slate-800">
          <button 
            type="button"
            className="w-full bg-transparent border border-slate-700 text-slate-300 font-medium py-3 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            SSO com Google Workspace
          </button>
        </div>
        
        <p className="text-center text-xs text-slate-600">
          SuperAds IA Solutions © 2024. All rights reserved.
        </p>
      </div>
    </div>
  );
};