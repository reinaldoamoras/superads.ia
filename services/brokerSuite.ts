// Central do Corretor: CRM, agenda, calculadora, scripts, radar, alertas e
// relatórios sobre os dados reais já existentes (leads, canal_pro_listings,
// sales_machine_tasks, social_posts) + lead_activities/scripts (migration 004).
// Mesmo serviço nos dois apps. Sem credenciais, sem envio automático.
import { listRows, insertRow, updateRow, deleteRow } from './supabase';
import { listListings, listTasks, listSocialPosts, addTask, type CanalProListing, type MachineTask, type SocialPost } from './salesMachine';

export type LeadStage = 'new' | 'contacted' | 'visit' | 'proposal' | 'sold' | 'lost' | 'dormant';
export interface SuiteLead {
  id: string; name: string; email: string | null; phone: string | null; origin: string;
  stage: LeadStage; temperature: 'cold' | 'warm' | 'hot' | null;
  next_step: string | null; next_step_at: string | null; last_touch_at: string | null;
  notes: string | null; opt_out: boolean; created_at: string;
}
export interface LeadActivity {
  id: string; lead_id: string | null; kind: string; title: string; detail: string | null;
  scheduled_at: string | null; done_at: string | null; status: string; created_at: string;
}
export interface ScriptRow { id: string; category: string; title: string; body: string; channel: string; }

export const STAGES: { key: LeadStage; label: string }[] = [
  { key: 'new', label: 'Novo' }, { key: 'contacted', label: 'Contatado' },
  { key: 'visit', label: 'Visita' }, { key: 'proposal', label: 'Proposta' },
  { key: 'sold', label: 'Vendido' }, { key: 'dormant', label: 'Dormindo' }, { key: 'lost', label: 'Perdido' },
];

export const listSuiteLeads = () => listRows<SuiteLead>('leads');
export const addSuiteLead = (name: string, phone: string, origin: string) =>
  insertRow<SuiteLead>('leads', { name, phone: phone || null, origin: origin || 'manual', stage: 'new' });
export const setLeadStage = (id: string, stage: LeadStage) =>
  updateRow('leads', id, { stage, last_touch_at: new Date().toISOString() });
export const setLeadNextStep = (id: string, next_step: string, next_step_at: string | null) =>
  updateRow('leads', id, { next_step, next_step_at });

export const listActivities = () =>
  listRows<LeadActivity>('lead_activities', 'select=*&order=scheduled_at.asc.nullslast,created_at.desc');
export const addActivity = (lead_id: string | null, kind: string, title: string, scheduled_at: string | null) =>
  insertRow<LeadActivity>('lead_activities', { lead_id, kind, title, scheduled_at });
export const setActivityStatus = (id: string, status: string) =>
  updateRow('lead_activities', id, { status, done_at: status === 'done' ? new Date().toISOString() : null });

export const listScripts = () => listRows<ScriptRow>('scripts', 'select=*&order=category.asc,created_at.desc');
export const addScript = (category: string, title: string, body: string, channel: string) =>
  insertRow<ScriptRow>('scripts', { category, title, body, channel });
export const deleteScript = (id: string) => deleteRow('scripts', id);

export const addContentIdea = (network: string, title: string) =>
  insertRow<SocialPost>('social_posts', { network, title, status: 'idea' });
export const setPostStatus = (id: string, status: string) =>
  updateRow('social_posts', id, { status, published_at: status === 'published' ? new Date().toISOString() : null });

export { listListings, listTasks, listSocialPosts, addTask };
export type { CanalProListing, MachineTask, SocialPost };

/** Scripts prontos assinados René. Variáveis: {nome} {imovel} {bairro} {preco}. */
export const BUILTIN_SCRIPTS: { category: string; title: string; channel: string; body: string }[] = [
  { category: 'Primeiro contato', title: 'Lead Canal Pro — qualificar', channel: 'whatsapp',
    body: 'Olá, {nome}, tudo bem? Sou o René, corretor. Vi seu interesse no imóvel {imovel} no {bairro} ({preco}). Você procura para morar ou investir? Posso te mandar os detalhes e, se fizer sentido, agendar uma visita. — René SuperBroker' },
  { category: 'Follow-up', title: 'Sem resposta — toque 2', channel: 'whatsapp',
    body: 'Oi, {nome}, passando para saber se ainda faz sentido eu te ajudar com o {imovel}. Se o momento mudou, sem problema: me diz o que você procura hoje que eu te mando opções mais certeiras. — René' },
  { category: 'Visita', title: 'Confirmar visita', channel: 'whatsapp',
    body: '{nome}, confirmando nossa visita ao {imovel} no {bairro}. Levo a tabela e uma simulação de fluxo para você sair de lá com os números na mão. Alguma dúvida antes? — René' },
  { category: 'Proposta', title: 'Pós-visita — proposta', channel: 'whatsapp',
    body: '{nome}, gostou do {imovel}? Montei o fluxo pensando no seu momento: entrada, parcelas durante a obra e quitação. Quer que eu te apresente em 10 minutos e a gente ajuste juntos? — René' },
  { category: 'Reativação', title: 'Lead dormindo — novidade', channel: 'whatsapp',
    body: 'Oi, {nome}, sou o René. Surgiu uma oportunidade no {bairro} dentro do que você procurava ({preco}). Quer que eu te mande os detalhes antes de anunciar? — René SuperBroker' },
  { category: 'Proprietário', title: 'Permuta imóvel parado', channel: 'whatsapp',
    body: 'Olá, {nome}, sou o René, corretor na Zona Sul. Para proprietários com imóvel parado gerando condomínio e IPTU, existe uma alternativa de permuta que posso te apresentar sem compromisso, com avaliação do seu imóvel. Faz sentido conversarmos 10 minutos? — René' },
  { category: 'LinkedIn', title: 'Conexão aceita — abertura', channel: 'linkedin',
    body: 'Obrigado por conectar, {nome}. Trabalho com imóveis na Zona Sul (Paraíso, Moema, Itaim Bibi, Vila Nova Conceição e Jardins), para morar e investir. Se um dia precisar de leitura de mercado ou de uma opção específica, me chama. — René SuperBroker' },
  { category: 'Conteúdo', title: 'CTA vídeo — QUERO', channel: 'instagram',
    body: '{imovel} no {bairro} por {preco}. Quer a simulação completa? Comenta QUERO ou chama no WhatsApp (11) 99259-5812. — René SuperBroker' },
];

export function fillScript(body: string, vars: Record<string, string>): string {
  return body.replace(/\{(\w+)\}/g, (_, k: string) => vars[k]?.trim() || `{${k}}`);
}

/** Fluxo de lançamento: % na obra (ex. 45) + quitação (ex. 55). Valores ilustrativos. */
export interface FlowInput {
  price: number; obraPct: number; atoPct: number; curtoPct: number; curtoN: number;
  mensaisPct: number; mensaisN: number; anuaisPct: number; anuaisN: number; chavesPct: number;
  commissionPct: number; premioPct: number;
}
export interface FlowLine { label: string; pct: number; total: number; each: number; n: number }
export function calcFlow(i: FlowInput): { lines: FlowLine[]; obraTotal: number; quitacao: number; obraSumPct: number; commission: number; premio: number; ok: boolean } {
  const line = (label: string, pct: number, n: number): FlowLine => {
    const total = (i.price * pct) / 100;
    return { label, pct, total, n: Math.max(1, n), each: total / Math.max(1, n) };
  };
  const lines = [
    line('Ato', i.atoPct, 1), line('Curto prazo', i.curtoPct, i.curtoN),
    line('Mensais', i.mensaisPct, i.mensaisN), line('Anuais', i.anuaisPct, i.anuaisN),
    line('Chaves', i.chavesPct, 1),
  ];
  const obraSumPct = lines.reduce((s, l) => s + l.pct, 0);
  return {
    lines, obraSumPct, obraTotal: (i.price * i.obraPct) / 100,
    quitacao: (i.price * (100 - i.obraPct)) / 100,
    commission: (i.price * i.commissionPct) / 100, premio: (i.price * i.premioPct) / 100,
    ok: Math.abs(obraSumPct - i.obraPct) < 0.01,
  };
}

/** Alertas de anúncios Canal Pro que pedem ação. */
export function listingAlerts(listings: CanalProListing[]): { listing: CanalProListing; reason: string }[] {
  const out: { listing: CanalProListing; reason: string }[] = [];
  for (const l of listings) {
    if (l.status === 'blocked') out.push({ listing: l, reason: 'Anúncio bloqueado' });
    else if (l.status === 'published' && (l.quality_score ?? 10) < 9) out.push({ listing: l, reason: `Nota ${l.quality_score ?? '—'} abaixo de 9: fotos/descrição/custos` });
    else if (l.status === 'published' && l.views >= 50 && l.leads === 0) out.push({ listing: l, reason: `${l.views} views e 0 leads: capa/preço/CTA` });
    else if (l.status === 'published' && l.views === 0) out.push({ listing: l, reason: '0 views: candidato a troca' });
  }
  return out;
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const head = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [head.join(';'), ...rows.map((r) => head.map((h) => esc(r[h])).join(';'))].join('\n');
}
