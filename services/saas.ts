// SaaS vendável: planos, checkout Kiwify configurável, onboarding, admin, prova.
// Sem cobrança no app: o botão registra intenção e abre o checkout externo
// somente se a URL estiver configurada por variável de ambiente.
import { listRows, insertRow, updateRow, rpc, getSession, fetchProfile } from './supabase';

export interface Plan {
  id: string;
  name: string;
  price_cents: number;
  billing_cycle: string;
  credits_monthly: number;
  features: string[];
  checkout_url?: string | null;
  sort_order?: number;
}

// Checkout por plano via env (placeholder até criar produtos Kiwify de assinatura).
// Ex.: VITE_KIWIFY_CHECKOUT_PRO=https://pay.kiwify.com.br/XXXX
function checkoutFromEnv(planId: string): string {
  const env = (import.meta as any).env || {};
  return String(env[`VITE_KIWIFY_CHECKOUT_${planId.toUpperCase()}`] || '').trim();
}

export const FALLBACK_PLANS: Plan[] = [
  { id: 'beta', name: 'Beta', price_cents: 0, billing_cycle: 'monthly', credits_monthly: 50, sort_order: 0,
    features: ['Acesso beta', '50 créditos IA', 'CRM e máquina de vendas'] },
  { id: 'essencial', name: 'Essencial', price_cents: 4900, billing_cycle: 'monthly', credits_monthly: 200, sort_order: 1,
    features: ['CRM pipeline completo', 'WhatsApp 1 a 1 com scripts', 'Radar de conteúdo', '200 créditos IA/mês'] },
  { id: 'pro', name: 'Pro', price_cents: 9700, billing_cycle: 'monthly', credits_monthly: 600, sort_order: 2,
    features: ['Tudo do Essencial', 'Anúncios Canal Pro + alertas de nota', 'Calculadora fluxo/comissão', '600 créditos IA/mês'] },
  { id: 'imobiliaria', name: 'Imobiliária', price_cents: 29700, billing_cycle: 'monthly', credits_monthly: 2000, sort_order: 3,
    features: ['Tudo do Pro', 'Equipe e relatórios de gestão', 'Prova lead/venda por corretor', '2000 créditos IA/mês'] },
];

export function planCheckoutUrl(plan: Plan): string {
  return checkoutFromEnv(plan.id) || plan.checkout_url || '';
}
export const checkoutConfigured = (plan: Plan) => /^https:\/\//.test(planCheckoutUrl(plan));
export const brl = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export async function fetchPlans(): Promise<Plan[]> {
  try {
    const rows = await listRows<Plan>('plans', 'select=*&active=eq.true&order=sort_order.asc');
    if (rows.length) return rows.map((p) => ({ ...p, features: Array.isArray(p.features) ? p.features : [] }));
  } catch { /* migration 006 ainda não rodada: usa catálogo local */ }
  return FALLBACK_PLANS;
}

export interface Subscription {
  id: string; plan: string; plan_id?: string | null; status: string;
  price_cents?: number | null; current_period_end?: string | null; source: string;
}
export async function mySubscription(): Promise<Subscription | null> {
  try {
    const rows = await listRows<Subscription>('subscriptions', 'select=*&order=created_at.desc&limit=1');
    return rows[0] || null;
  } catch { return null; }
}

/** Registra intenção de checkout (sem cobrar). Retorna URL externa ou ''. */
export async function startCheckout(plan: Plan): Promise<string> {
  const session = getSession();
  try {
    await insertRow('checkout_intents', { plan_id: plan.id, email: session?.user.email || null });
  } catch { /* tabela pode não existir antes da migration; não bloqueia */ }
  return checkoutConfigured(plan) ? planCheckoutUrl(plan) : '';
}

// -------------------------------------------------------------- onboarding
export interface OnboardingData {
  display_name: string; whatsapp: string; creci: string;
  city: string; neighborhoods: string; focus: string; terms: boolean;
}
export const TERMS_VERSION = '2026-12-14';
export async function saveOnboarding(d: OnboardingData): Promise<void> {
  const session = getSession();
  if (!session) throw new Error('Faça login para continuar.');
  await updateRow('profiles', session.user.id, {
    display_name: d.display_name.trim() || null,
    whatsapp: d.whatsapp.trim() || null,
    creci: d.creci.trim() || null,
    city: d.city.trim() || null,
    neighborhoods: d.neighborhoods.trim() || null,
    focus: d.focus,
    onboarding_step: 3,
    onboarding_completed_at: new Date().toISOString(),
    terms_accepted_at: d.terms ? new Date().toISOString() : null,
    terms_version: d.terms ? TERMS_VERSION : null,
  });
}
export async function currentProfile() { return fetchProfile(); }

// ------------------------------------------------------------------- admin
export interface AdminMetrics {
  users_total: number; users_7d: number; users_30d: number;
  onboarding_completed: number; subscriptions_active: number;
  subscriptions_past_due: number; subscriptions_canceled_30d: number;
  mrr_cents: number; checkout_intents_30d: number;
  plans_breakdown: Record<string, number>;
  leads_total: number; sales_total: number; sales_value_total: number;
  generations_30d: number;
}
export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  return rpc<AdminMetrics>('admin_metrics');
}

// -------------------------------------------------------- prova lead/venda
export interface ProofMetrics {
  leads: number; contacted: number; visits: number; proposals: number;
  sold: number; lost: number; salesValue: number;
  leadToVisit: number; visitToProposal: number; proposalToSale: number;
  byOrigin: { origin: string; leads: number; sold: number }[];
  listings: number; listingsViews: number; listingsLeads: number; avgScore: number | null;
  whatsappSent: number; whatsappReplied: number;
}
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);

export async function fetchProof(): Promise<ProofMetrics> {
  const safe = async <T,>(p: Promise<T[]>): Promise<T[]> => { try { return await p; } catch { return []; } };
  const [leads, listings, wa] = await Promise.all([
    safe(listRows<any>('leads', 'select=stage,origin,sale_value&limit=5000')),
    safe(listRows<any>('canal_pro_listings', 'select=views,leads,quality_score,status&limit=5000')),
    safe(listRows<any>('whatsapp_followups', 'select=status&limit=5000')),
  ]);
  const count = (stage: string) => leads.filter((l) => l.stage === stage).length;
  const visits = count('visit') + count('proposal') + count('sold');
  const proposals = count('proposal') + count('sold');
  const sold = count('sold');
  const origins = new Map<string, { origin: string; leads: number; sold: number }>();
  for (const l of leads) {
    const o = origins.get(l.origin || 'manual') || { origin: l.origin || 'manual', leads: 0, sold: 0 };
    o.leads += 1; if (l.stage === 'sold') o.sold += 1;
    origins.set(o.origin, o);
  }
  const scores = listings.map((l) => Number(l.quality_score)).filter((n) => n > 0);
  return {
    leads: leads.length,
    contacted: leads.length - count('new'),
    visits, proposals, sold, lost: count('lost'),
    salesValue: leads.filter((l) => l.stage === 'sold')
      .reduce((s, l) => s + (Number(l.sale_value) || 0), 0),
    leadToVisit: pct(visits, leads.length),
    visitToProposal: pct(proposals, visits),
    proposalToSale: pct(sold, proposals),
    byOrigin: [...origins.values()].sort((a, b) => b.leads - a.leads),
    listings: listings.length,
    listingsViews: listings.reduce((s, l) => s + (Number(l.views) || 0), 0),
    listingsLeads: listings.reduce((s, l) => s + (Number(l.leads) || 0), 0),
    avgScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
    whatsappSent: wa.filter((w) => ['sent', 'replied', 'no_reply'].includes(w.status)).length,
    whatsappReplied: wa.filter((w) => w.status === 'replied').length,
  };
}
