// Máquina de vendas: Canal Pro, Órulo, redes e tarefas — dados reais do Supabase
// compartilhado entre SuperBroker e SuperAds (mesma conta). Sync é manual/import
// CSV-JSON: nenhuma credencial de terceiro, nenhum scraping.
import { listRows, insertRow, updateRow } from './supabase';

export interface Integration { id: string; provider: string; status: string; handle: string | null; url: string | null; notes: string | null; last_sync_at: string | null; }
export interface CanalProListing { id: string; code: string; title: string | null; address: string | null; neighborhood: string | null; price: number | null; area_m2: number | null; quality_score: number | null; views: number; leads: number; status: string; destaque: boolean; source: string; url: string | null; }
export interface MachineRun { id: string; run_date: string; kind: string; summary: string | null; metrics: Record<string, unknown>; created_at: string; }
export interface MachineTask { id: string; channel: string; title: string; detail: string | null; status: string; priority: number; due_at: string | null; }
export interface SocialAccount { id: string; network: string; handle: string; url: string | null; followers: number | null; views_30d: number | null; }
export interface SocialPost { id: string; network: string; title: string; url: string | null; views: number; likes: number; comments: number; status: string; published_at: string | null; }

export const PROVIDERS: { key: string; label: string; url: string }[] = [
  { key: 'canal_pro', label: 'Canal Pro (ZAP/Viva Real/OLX)', url: 'https://canalpro.grupozap.com' },
  { key: 'orulo', label: 'Órulo (lançamentos)', url: 'https://www.orulo.com.br' },
  { key: 'orbitare', label: 'Orbitare (proprietários)', url: 'https://orbitare.com.br' },
  { key: 'teamer', label: 'Teamer (clientes Trisul)', url: 'https://trisul.teamer.com.br' },
  { key: 'trisul_vendas', label: 'Trisul Vendas (tabelas)', url: 'https://app.trisul-sa.com.br' },
  { key: 'instagram', label: 'Instagram @renee.superbroker', url: 'https://www.instagram.com/renee.superbroker' },
  { key: 'tiktok', label: 'TikTok @renee.superbroker', url: 'https://www.tiktok.com/@renee.superbroker' },
  { key: 'youtube', label: 'YouTube @reneesuperbroker', url: 'https://www.youtube.com/@reneesuperbroker' },
  { key: 'linkedin', label: 'LinkedIn René SuperBroker', url: 'https://www.linkedin.com' },
  { key: 'kiwify', label: 'Kiwify (Lead Todo Dia)', url: 'https://pay.kiwify.com.br/PN1pg8P' },
  { key: 'superbroker', label: 'SuperBroker IA', url: 'https://superbroker-ia.vercel.app' },
  { key: 'whatsapp', label: 'WhatsApp (leads 1 a 1)', url: 'https://wa.me/5511992595812' },
  { key: 'superads', label: 'SuperAds IA', url: 'https://superads-nine.vercel.app' },
];

export const listIntegrations = () => listRows<Integration>('integrations');
export const listListings = () => listRows<CanalProListing>('canal_pro_listings', 'select=*&order=views.desc');
export const listRuns = () => listRows<MachineRun>('sales_machine_runs');
export const listTasks = () => listRows<MachineTask>('sales_machine_tasks', 'select=*&order=priority.asc,created_at.desc');
export const listSocialAccounts = () => listRows<SocialAccount>('social_accounts');
export const listSocialPosts = () => listRows<SocialPost>('social_posts', 'select=*&order=views.desc');

export async function ensureIntegrations(existing: Integration[]): Promise<void> {
  const have = new Set(existing.map((i) => i.provider));
  for (const p of PROVIDERS) {
    if (!have.has(p.key)) {
      await insertRow('integrations', { provider: p.key, status: 'manual', url: p.url });
    }
  }
}
export const setIntegrationStatus = (id: string, status: string) =>
  updateRow('integrations', id, { status, last_sync_at: new Date().toISOString() });
export const setTaskStatus = (id: string, status: string) => updateRow('sales_machine_tasks', id, { status });
export const addTask = (channel: string, title: string, detail?: string) =>
  insertRow('sales_machine_tasks', { channel, title, detail: detail || null });

/** Importa anúncios Canal Pro de CSV/JSON colado. Colunas: code,title,address,neighborhood,price,area_m2,quality_score,views,leads,status */
export async function importListings(text: string): Promise<number> {
  const trimmed = text.trim();
  let rows: Record<string, unknown>[] = [];
  if (trimmed.startsWith('[')) {
    rows = JSON.parse(trimmed) as Record<string, unknown>[];
  } else {
    const lines = trimmed.split(/\r?\n/).filter(Boolean);
    const head = lines[0].split(/[,;]/).map((h) => h.trim().toLowerCase());
    rows = lines.slice(1).map((line) => {
      const cells = line.split(/[,;]/);
      const row: Record<string, unknown> = {};
      head.forEach((h, i) => { row[h] = cells[i]?.trim(); });
      return row;
    });
  }
  let count = 0;
  for (const r of rows) {
    if (!r.code) continue;
    const num = (v: unknown) => (v === undefined || v === '' || v === null ? null : Number(String(v).replace(/\./g, '').replace(',', '.')));
    await insertRow('canal_pro_listings', {
      code: String(r.code), title: (r.title as string) || null, address: (r.address as string) || null,
      neighborhood: (r.neighborhood as string) || null, price: num(r.price), area_m2: num(r.area_m2),
      quality_score: num(r.quality_score), views: num(r.views) ?? 0, leads: num(r.leads) ?? 0,
      status: (r.status as string) || 'published', source: 'import',
    }).catch(() => null); // código duplicado: ignora, não sobrescreve
    count += 1;
  }
  return count;
}

/** Registra a rodada do dia (máquina 08:31 / radar 18:06) com resumo colado. */
export const addRun = (kind: string, summary: string) =>
  insertRow('sales_machine_runs', { kind, summary });
