// Máquina de vendas: Canal Pro, Órulo, redes e tarefas — dados reais do Supabase
// compartilhado entre SuperBroker e SuperAds (mesma conta). Sync é manual/import
// CSV-JSON: nenhuma credencial de terceiro, nenhum scraping.
import { listRows, insertRow, updateRow } from './supabase';

export interface Integration { id: string; provider: string; status: string; handle: string | null; url: string | null; notes: string | null; last_sync_at: string | null; }
export interface CanalProListing { id: string; code: string; title: string | null; address: string | null; neighborhood: string | null; price: number | null; area_m2: number | null; quality_score: number | null; views: number; leads: number; status: string; destaque: boolean; source: string; url: string | null; last_seen_at?: string | null; photos?: string[]; description?: string|null; bedrooms?: number|null; suites?: number|null; bathrooms?: number|null; parking?: number|null; condo?: number|null; iptu?: number|null; features?: string[]; public_url?: string|null; }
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

/** Importa/atualiza anúncios Canal Pro de CSV/JSON (arquivo ou colado).
 *  Colunas: code,title,address,neighborhood,price,area_m2,quality_score,views,leads,status,destaque,url
 *  Aceita cabeçalhos em português e CSV com aspas/; — código existente é atualizado. */
function parseCsv(text: string): Record<string, unknown>[] {
  const first = text.split(/\r?\n/).find((l) => l.trim()) || '';
  const delim = first.includes(';') && !first.includes(',') ? ';' : ',';
  const rows: string[][] = []; let cur: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === delim) { cur.push(cell); cell = ''; }
    else if (c === '\n') { cur.push(cell); rows.push(cur); cur = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || cur.length) { cur.push(cell); rows.push(cur); }
  const clean = rows.filter((r) => r.some((c) => c.trim()));
  if (clean.length < 2) return [];
  const alias: Record<string,string> = { codigo:'code', código:'code', titulo:'title', título:'title', endereco:'address', endereço:'address', bairro:'neighborhood', preco:'price', preço:'price', area:'area_m2', área:'area_m2', nota:'quality_score', qualidade:'quality_score', visualizacoes:'views', visualizações:'views', contatos:'leads' };
  const head = clean[0].map((h) => { const k = h.trim().toLowerCase(); return alias[k] || k; });
  return clean.slice(1).map((cells) => { const row: Record<string, unknown> = {}; head.forEach((h, i) => { row[h] = cells[i]?.trim(); }); return row; });
}

export async function importListings(text: string): Promise<number> {
  const trimmed = text.trim();
  const rows: Record<string, unknown>[] = trimmed.startsWith('[') || trimmed.startsWith('{')
    ? ((JSON.parse(trimmed) as any).listings || JSON.parse(trimmed)) as Record<string, unknown>[]
    : parseCsv(trimmed);
  const existing = new Map((await listListings()).map((l) => [l.code, l.id]));
  const num = (v: unknown) => {
    if (v === undefined || v === '' || v === null) return null;
    if (typeof v === 'number') return v;
    const s = String(v).replace(/[R$\s]/g, '');
    return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  };
  let count = 0;
  for (const r of rows) {
    if (!r.code) continue;
    const fields: Record<string, unknown> = {
      code: String(r.code), title: (r.title as string) || null, address: (r.address as string) || null,
      neighborhood: (r.neighborhood as string) || null, price: num(r.price), area_m2: num(r.area_m2),
      quality_score: num(r.quality_score), views: num(r.views) ?? 0, leads: num(r.leads) ?? 0,
      status: (r.status as string) || 'published', source: 'import',
      destaque: r.destaque === true || ['1','true','sim','x'].includes(String(r.destaque || '').toLowerCase()),
      url: (r.url as string) || null, photos: Array.isArray(r.photos)?r.photos:(typeof r.photos==='string'&&r.photos?r.photos.split('|').map(x=>x.trim()):[]), description:(r.description as string)||null, bedrooms:num(r.bedrooms), suites:num(r.suites), bathrooms:num(r.bathrooms), parking:num(r.parking), condo:num(r.condo), iptu:num(r.iptu), features:Array.isArray(r.features)?r.features:(typeof r.features==='string'&&r.features?r.features.split('|').map(x=>x.trim()):[]), public_url:(r.public_url as string)||(r.url as string)||null, last_seen_at: new Date().toISOString(),
    };
    const id = existing.get(String(r.code));
    if (id) await updateRow('canal_pro_listings', id, fields);
    else { const created = await insertRow<{id:string}>('canal_pro_listings', fields); existing.set(String(r.code), created.id); }
    count += 1;
  }
  return count;
}

/** Registra a rodada do dia (máquina 08:31 / radar 18:06) com resumo colado. */
export const addRun = (kind: string, summary: string) =>
  insertRow('sales_machine_runs', { kind, summary });
