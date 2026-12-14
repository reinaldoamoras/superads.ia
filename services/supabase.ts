// Supabase client (Auth + PostgREST) via fetch — no extra dependency.
// VITE_SUPABASE_ANON_KEY is the public anon key; Row Level Security in the
// database is what protects data. Never put the service_role key here.
const SUPABASE_URL = String(import.meta.env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = String(import.meta.env?.VITE_SUPABASE_ANON_KEY || '');

export const backendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const APP_NAME = 'superads';

export interface SessionUser { id: string; email: string }
export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number; // epoch seconds
  user: SessionUser;
}
export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  whatsapp: string | null;
  creci: string | null;
  plan: string;
  credits: number;
  role?: string;
  city?: string | null;
  neighborhoods?: string | null;
  focus?: string | null;
  onboarding_completed_at?: string | null;
  terms_accepted_at?: string | null;
}

const SESSION_KEY = 'superbroker_supabase_session';
let memorySession: Session | null = null;
const listeners = new Set<(s: Session | null) => void>();

function emit() { listeners.forEach((fn) => fn(memorySession)); }
export function onSessionChange(fn: (s: Session | null) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persist(session: Session | null) {
  memorySession = session;
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* private mode */ }
  emit();
}

export function getSession(): Session | null {
  if (memorySession) return memorySession;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) memorySession = JSON.parse(raw) as Session;
  } catch { /* ignore */ }
  return memorySession;
}

export class BackendError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'BackendError';
    this.status = status;
  }
}

function friendlyAuthError(data: any, fallback: string): string {
  const msg = String(data?.msg || data?.message || data?.error_description || data?.error || '');
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.';
  if (/already registered|already exists/i.test(msg)) return 'Este e-mail já tem conta. Faça login.';
  if (/password.*(least|short|characters)/i.test(msg)) return 'Senha muito curta. Use pelo menos 6 caracteres.';
  if (/email.*confirm/i.test(msg)) return 'Confirme seu e-mail pelo link enviado e depois faça login.';
  if (/rate limit|too many/i.test(msg)) return 'Muitas tentativas. Aguarde alguns minutos.';
  return msg || fallback;
}

async function authFetch(path: string, body?: unknown, token?: string): Promise<any> {
  if (!backendConfigured) throw new BackendError('Backend não configurado.', 503);
  const res = await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new BackendError(friendlyAuthError(data, 'Não foi possível concluir. Tente novamente.'), res.status);
  return data;
}

function toSession(data: any): Session {
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    user: { id: data.user.id, email: data.user.email || '' },
  };
}

export async function signUp(email: string, password: string, displayName: string): Promise<{ needsEmailConfirmation: boolean }> {
  const data = await authFetch('/signup', {
    email: email.trim(),
    password,
    data: { display_name: displayName.trim() || undefined },
  });
  if (data?.access_token) {
    persist(toSession(data));
    return { needsEmailConfirmation: false };
  }
  return { needsEmailConfirmation: true };
}

export async function signIn(email: string, password: string): Promise<Session> {
  const data = await authFetch('/token?grant_type=password', { email: email.trim(), password });
  const session = toSession(data);
  persist(session);
  return session;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const redirect = typeof window !== 'undefined' ? window.location.origin : undefined;
  await authFetch(`/recover${redirect ? `?redirect_to=${encodeURIComponent(redirect)}` : ''}`, { email: email.trim() });
}

export async function signOut(): Promise<void> {
  const session = getSession();
  persist(null);
  if (session && backendConfigured) {
    try { await authFetch('/logout', {}, session.access_token); } catch { /* already signed out locally */ }
  }
}

/** Returns a valid access token, refreshing when close to expiry. */
export async function getAccessToken(): Promise<string | null> {
  const session = getSession();
  if (!session || !backendConfigured) return null;
  if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
  try {
    const data = await authFetch('/token?grant_type=refresh_token', { refresh_token: session.refresh_token });
    const refreshed = toSession(data);
    persist(refreshed);
    return refreshed.access_token;
  } catch {
    persist(null);
    return null;
  }
}

// ------------------------------------------------------------ PostgREST CRUD
async function rest(path: string, init: RequestInit = {}): Promise<any> {
  if (!backendConfigured) throw new BackendError('Backend não configurado.', 503);
  const token = await getAccessToken();
  if (!token) throw new BackendError('Faça login para continuar.', 401);
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new BackendError(data?.message || 'Não foi possível salvar/ler os dados.', res.status);
  }
  return data;
}

export async function fetchProfile(): Promise<Profile | null> {
  const session = getSession();
  if (!session) return null;
  const rows = await rest(`/profiles?id=eq.${session.user.id}&select=*`);
  return Array.isArray(rows) && rows[0] ? (rows[0] as Profile) : null;
}

export async function updateProfile(fields: { display_name?: string; whatsapp?: string; creci?: string }): Promise<Profile> {
  const session = getSession();
  if (!session) throw new BackendError('Faça login para continuar.', 401);
  const rows = await rest(`/profiles?id=eq.${session.user.id}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(fields),
  });
  return rows[0] as Profile;
}

export async function listRows<T>(table: string, query = 'select=*&order=created_at.desc'): Promise<T[]> {
  const rows = await rest(`/${table}?${query}`);
  return Array.isArray(rows) ? rows : [];
}

export async function insertRow<T>(table: string, row: Record<string, unknown>): Promise<T> {
  const session = getSession();
  if (!session) throw new BackendError('Faça login para continuar.', 401);
  const rows = await rest(`/${table}`, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ owner_id: session.user.id, ...row }),
  });
  return rows[0] as T;
}

export async function updateRow<T>(table: string, id: string, fields: Record<string, unknown>): Promise<T> {
  const rows = await rest(`/${table}?id=eq.${id}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(fields),
  });
  return rows[0] as T;
}

export async function deleteRow(table: string, id: string): Promise<void> {
  await rest(`/${table}?id=eq.${id}`, { method: 'DELETE' });
}

export interface GenerationRow {
  id: string;
  app: string;
  kind: string;
  model: string | null;
  credits_charged: number;
  status: string;
  created_at: string;
}

export async function listGenerations(limit = 20): Promise<GenerationRow[]> {
  return listRows<GenerationRow>('generations', `select=*&order=created_at.desc&limit=${limit}`);
}

export async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  return rest(`/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) }) as Promise<T>;
}
