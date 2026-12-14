import React, { useEffect, useState } from 'react';
import {
  backendConfigured, getSession, onSessionChange, signIn, signUp,
  requestPasswordReset, fetchProfile, type Session, type Profile,
} from '../services/supabase';
import { LandingPage } from './Saas';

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
  const [showLanding, setShowLanding] = useState(false);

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
            Falta conectar o Supabase (login, campanhas, clientes e créditos reais).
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

  if (showLanding) {
    return <LandingPage onStart={() => { setShowLanding(false); setMode('signup'); }} />;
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

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-[#c9a227]/40 focus:border-[#c9a227] outline-none';
  const tabCls = (active: boolean) =>
    `flex-1 py-2 rounded-lg text-sm font-semibold ${active ? 'sb-cta'  : 'text-slate-400 hover:text-white'}`;

  return (
    <div className="min-h-screen sb-hero grid lg:grid-cols-[1.15fr_1fr]">
      <section className="hidden lg:flex flex-col justify-between p-14">
        <div className="flex items-center gap-3">
          <div className="sb-logo-mark w-11 h-11 rounded-2xl flex items-center justify-center font-black text-lg">S</div>
          <div><p className="font-extrabold text-white text-lg leading-none">{appTitle}</p>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#e8c766] mt-1">Marketing para qualquer negócio</p></div>
        </div>
        <div className="space-y-6 max-w-xl">
          <h2 className="text-5xl font-extrabold text-white leading-[1.05]">Do cachorro-quente à grande empresa, <span className="sb-gold">marketing na palma da mão.</span></h2>
          <p className="text-slate-300/90 text-lg">Campanha, anúncio, post, vídeo, página de vendas, WhatsApp e métricas com IA — sem contratar gestor de tráfego.</p>
          <ul className="space-y-3 text-slate-200">
            {['Crie e publique do celular, em minutos','Clientes chegando e respondidos no WhatsApp','Métricas claras: gasto, cliques, clientes e vendas'].map((t)=>(
              <li key={t} className="flex gap-3"><span className="text-[#e8c766] font-black">✓</span>{t}</li>))}
          </ul>
        </div>
        <p className="text-xs text-slate-500">Beta com operação real · Sem promessa de venda · Seus dados isolados por conta</p>
      </section>
      <section className="flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 sb-glass rounded-3xl p-7 animate-fade-in">
        <div className="text-center space-y-1">
          <div className="sb-logo-mark w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl mx-auto lg:hidden">S</div>
          <h1 className="text-3xl font-extrabold text-white">{appTitle}</h1>
          <p className="text-slate-400 text-sm">Entre com sua conta para usar seus dados reais.</p>
        </div>

        <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button type="button" className={tabCls(mode === 'login')} onClick={() => setMode('login')}>Entrar</button>
          <button type="button" className={tabCls(mode === 'signup')} onClick={() => setMode('signup')}>Criar conta</button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <input className={inputCls} placeholder="Nome do seu negócio" value={name}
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
            className="sb-cta w-full disabled:opacity-60 font-extrabold py-3.5 rounded-xl">
            {busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Enviar link de recuperação'}
          </button>
        </form>

        <button type="button" onClick={() => setShowLanding(true)}
          className="w-full text-[#e8c766] hover:brightness-125 text-sm font-bold">Conhecer a plataforma e os planos</button>
        {mode !== 'recover' ? (
          <button type="button" onClick={() => setMode('recover')}
            className="w-full text-slate-400 hover:text-white text-sm">Esqueci minha senha</button>
        ) : (
          <button type="button" onClick={() => setMode('login')}
            className="w-full text-slate-400 hover:text-white text-sm">Voltar para o login</button>
        )}
      </div>
      </section>
    </div>
  );
};
