import React, { useEffect, useState } from 'react';
import {
  backendConfigured, getSession, onSessionChange, signIn, signUp,
  requestPasswordReset, fetchProfile, type Session, type Profile,
} from '../services/supabase';

export interface AuthState {
  session: Session;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
}

type Mode = 'login' | 'signup' | 'recover';

/**
 * Real login gate. Without VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY the app
 * shows a clear "backend não configurado" screen instead of demo data.
 */
export const AuthGate: React.FC<{
  appTitle: string;
  children: (auth: AuthState) => React.ReactNode;
}> = ({ appTitle, children }) => {
  const [session, setSession] = useState<Session | null>(() => getSession());
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => onSessionChange(setSession), []);

  const refreshProfile = async () => {
    try { setProfile(await fetchProfile()); } catch { setProfile(null); }
  };

  useEffect(() => {
    if (session) { void refreshProfile(); } else { setProfile(null); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  if (!backendConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-8 text-center space-y-3">
          <h1 className="text-2xl font-bold text-white">{appTitle}</h1>
          <p className="text-amber-300 font-semibold">Backend não configurado</p>
          <p className="text-slate-400 text-sm">
            Falta conectar o Supabase (login, imóveis, leads e créditos reais).
            Configure <code className="text-slate-200">VITE_SUPABASE_URL</code> e{' '}
            <code className="text-slate-200">VITE_SUPABASE_ANON_KEY</code> na Vercel
            e faça um novo deploy. Nenhum dado fictício é exibido como real.
          </p>
        </div>
      </div>
    );
  }

  if (session) {
    return <>{children({ session, profile, refreshProfile })}</>;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else if (mode === 'signup') {
        const { needsEmailConfirmation } = await signUp(email, password, name);
        if (needsEmailConfirmation) {
          setNotice('Conta criada. Confirme o e-mail pelo link enviado e depois faça login.');
          setMode('login');
        }
      } else {
        await requestPasswordReset(email);
        setNotice('Se o e-mail tiver conta, enviamos o link de recuperação.');
        setMode('login');
      }
    } catch (err: any) {
      setError(err?.message || 'Não foi possível concluir. Tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  const inputCls = 'w-full bg-slate-900 border border-slate-700 rounded-xl py-3 px-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none';
  const tabCls = (active: boolean) =>
    `flex-1 py-2 rounded-lg text-sm font-semibold ${active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold text-white">{appTitle}</h1>
          <p className="text-slate-400 text-sm">Entre com sua conta para usar seus dados reais.</p>
        </div>

        <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button type="button" className={tabCls(mode === 'login')} onClick={() => setMode('login')}>Entrar</button>
          <button type="button" className={tabCls(mode === 'signup')} onClick={() => setMode('signup')}>Criar conta</button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <input className={inputCls} placeholder="Seu nome comercial" value={name}
              onChange={(e) => setName(e.target.value)} autoComplete="name" />
          )}
          <input className={inputCls} type="email" required placeholder="E-mail" value={email}
            onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          {mode !== 'recover' && (
            <input className={inputCls} type="password" required minLength={6} placeholder="Senha"
              value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          )}
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-900/40 rounded-lg p-3">{error}</p>}
          {notice && <p className="text-emerald-300 text-sm bg-emerald-900/20 border border-emerald-900/40 rounded-lg p-3">{notice}</p>}
          <button type="submit" disabled={busy}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl">
            {busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Enviar link de recuperação'}
          </button>
        </form>

        {mode !== 'recover' ? (
          <button type="button" onClick={() => setMode('recover')}
            className="w-full text-slate-400 hover:text-white text-sm">Esqueci minha senha</button>
        ) : (
          <button type="button" onClick={() => setMode('login')}
            className="w-full text-slate-400 hover:text-white text-sm">Voltar para o login</button>
        )}
      </div>
    </div>
  );
};
