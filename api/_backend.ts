// Server-only Supabase auth/credits/usage for /api/ai.
// Verifies the user's JWT against Supabase Auth, debits credits through the
// consume_ai_credits RPC (auth.uid() comes from the token) and records the
// generation. Uses only the public anon key + the user's own JWT — the
// service_role key is never needed here and must never ship to the client.
declare const process: { env: Record<string, string | undefined> };

const SUPABASE_URL = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = String(process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '');

export const backendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const APP_NAME = 'superads';

// Credit cost per AI action. Status/download of an already-paid video are free.
export const ACTION_CREDITS: Record<string, number> = {
  text: 1,
  image: 5,
  'video-start': 20,
  'video-status': 0,
  'video-download': 0,
  'live-token': 5,
};

export interface AuthenticatedUser { id: string; email: string; token: string }

function bearerToken(req: any): string | null {
  const header = req.headers?.authorization || req.headers?.Authorization;
  const match = typeof header === 'string' ? header.match(/^Bearer\s+(.+)$/i) : null;
  return match ? match[1].trim() : null;
}

/** Verifies the JWT with Supabase Auth. Returns null when missing/invalid. */
export async function authenticate(req: any): Promise<AuthenticatedUser | null> {
  const token = bearerToken(req);
  if (!token || !backendConfigured) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const user = await res.json().catch(() => null);
    if (!user?.id) return null;
    return { id: user.id, email: user.email || '', token };
  } catch {
    return null;
  }
}

export type CreditResult =
  | { ok: true; remaining: number }
  | { ok: false; status: number; code: string; message: string };

/** Debits credits server-side. Insufficient balance -> 402, no AI call made. */
export async function consumeCredits(user: AuthenticatedUser, cost: number): Promise<CreditResult> {
  if (cost <= 0) return { ok: true, remaining: -1 };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/consume_ai_credits`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_cost: cost }),
    });
    if (res.ok) {
      const remaining = await res.json().catch(() => null);
      return { ok: true, remaining: typeof remaining === 'number' ? remaining : -1 };
    }
    const data = await res.json().catch(() => null);
    const hint = String(data?.message || '');
    if (/insufficient_credits/i.test(hint)) {
      return { ok: false, status: 402, code: 'INSUFFICIENT_CREDITS', message: 'Créditos de IA insuficientes. Recarregue para continuar gerando.' };
    }
    console.error('[api/ai]', { code: 'CREDITS_RPC_FAILED', upstreamStatus: res.status });
    return { ok: false, status: 503, code: 'BACKEND_NOT_READY', message: 'Backend de créditos indisponível. Tente novamente em instantes.' };
  } catch {
    return { ok: false, status: 503, code: 'BACKEND_NOT_READY', message: 'Backend de créditos indisponível. Tente novamente em instantes.' };
  }
}

/** Records usage without prompt/personal data. Best-effort: never breaks the reply. */
export async function recordGeneration(
  user: AuthenticatedUser,
  kind: string,
  creditsCharged: number,
  status: 'ok' | 'error',
): Promise<void> {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/generations`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        owner_id: user.id,
        app: APP_NAME,
        kind,
        credits_charged: creditsCharged,
        status,
      }),
    });
  } catch {
    console.error('[api/ai]', { code: 'GENERATION_LOG_FAILED', kind });
  }
}
