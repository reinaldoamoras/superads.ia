import React, { useEffect, useMemo, useState } from 'react';
import {
  STAGES, BUILTIN_SCRIPTS, fillScript, calcFlow, listingAlerts, toCsv,
  listSuiteLeads, addSuiteLead, setLeadStage, setLeadNextStep,
  listActivities, addActivity, setActivityStatus,
  listScripts, addScript, deleteScript, addContentIdea, setPostStatus,
  listListings, listTasks, listSocialPosts, addTask,
  type SuiteLead, type LeadActivity, type ScriptRow, type LeadStage,
  type CanalProListing, type MachineTask, type SocialPost,
} from '../services/brokerSuite';

const card = 'bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-slate-900';
const btn = 'bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60';
const ghost = 'text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-60';
const input = 'border border-slate-300 rounded-lg px-3 py-2 text-sm w-full';
const money = (v: number | null | undefined) => v == null ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const when = (v: string | null) => v ? new Date(v).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'sem data';
const TABS = ['CRM', 'Agenda', 'Calculadora', 'Scripts', 'Radar de Conteúdo', 'Alertas de Anúncios', 'Relatórios'] as const;

/** Central do Corretor: pipeline, agenda, fluxo/comissão, scripts, radar,
 *  alertas Canal Pro e relatórios. Mesmos dados nos dois apps. */
export const BrokerSuite: React.FC = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]>('CRM');
  const [leads, setLeads] = useState<SuiteLead[]>([]);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [scripts, setScripts] = useState<ScriptRow[]>([]);
  const [listings, setListings] = useState<CanalProListing[]>([]);
  const [tasks, setTasks] = useState<MachineTask[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [l, li, t, p] = await Promise.allSettled([listSuiteLeads(), listListings(), listTasks(), listSocialPosts()]);
    if (l.status === 'fulfilled') setLeads(l.value);
    if (li.status === 'fulfilled') setListings(li.value);
    if (t.status === 'fulfilled') setTasks(t.value);
    if (p.status === 'fulfilled') setPosts(p.value);
    const [a, s] = await Promise.allSettled([listActivities(), listScripts()]);
    if (a.status === 'fulfilled') setActivities(a.value);
    if (s.status === 'fulfilled') setScripts(s.value);
    if (a.status === 'rejected' || s.status === 'rejected') {
      setError('Rode a migration 202612140004_broker_suite.sql no Supabase para agenda/atividades e scripts próprios. CRM, calculadora e alertas já funcionam com os dados atuais.');
    } else setError('');
  };
  useEffect(() => { void load(); }, []);
  const run = async (fn: () => Promise<unknown>, okMsg?: string) => {
    setBusy(true);
    try { await fn(); await load(); if (okMsg) setNotice(okMsg); }
    catch (e) { setError(e instanceof Error ? e.message : 'Erro'); }
    finally { setBusy(false); }
  };

  const alerts = useMemo(() => listingAlerts(listings), [listings]);
  const now = Date.now();
  const dueLeads = leads.filter((l) => l.next_step_at && !l.opt_out && !['sold', 'lost'].includes(l.stage))
    .sort((a, b) => String(a.next_step_at).localeCompare(String(b.next_step_at)));
  const overdue = dueLeads.filter((l) => new Date(l.next_step_at as string).getTime() < now);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <header>
        <h1 className="text-2xl font-black text-slate-900">Central do Corretor</h1>
        <p className="text-sm text-slate-500">Pipeline visita/proposta, agenda de follow-up, calculadora de fluxo e comissão, scripts, radar de conteúdo, alertas Canal Pro e relatórios — mesma base no SuperBroker e no SuperAds.</p>
      </header>
      {error && <div className="bg-amber-50 border border-amber-300 text-amber-900 text-sm rounded-xl p-4">{error}</div>}
      {notice && <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm rounded-xl p-3">{notice}</div>}
      <nav className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'}`}>
            {t}{t === 'Agenda' && overdue.length ? ` (${overdue.length} vencidos)` : ''}{t === 'Alertas de Anúncios' && alerts.length ? ` (${alerts.length})` : ''}
          </button>
        ))}
      </nav>

      {tab === 'CRM' && <Crm leads={leads} busy={busy} run={run} />}
      {tab === 'Agenda' && <Agenda leads={dueLeads} activities={activities} busy={busy} run={run} />}
      {tab === 'Calculadora' && <Calculator />}
      {tab === 'Scripts' && <Scripts scripts={scripts} leads={leads} busy={busy} run={run} setNotice={setNotice} />}
      {tab === 'Radar de Conteúdo' && <Radar posts={posts} busy={busy} run={run} />}
      {tab === 'Alertas de Anúncios' && (
        <section className={card}>
          <h2 className="font-black mb-1">Alertas Canal Pro</h2>
          <p className="text-xs text-slate-500 mb-3">Nota abaixo de 9, bloqueado, views sem lead ou 0 views. Gere a tarefa e ela entra na Máquina de Vendas.</p>
          {alerts.length === 0 && <p className="text-sm text-slate-500">Nenhum alerta. Importe os anúncios na Máquina de Vendas para acompanhar aqui.</p>}
          <div className="space-y-2">
            {alerts.map(({ listing: l, reason }) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-100 rounded-xl px-3 py-2">
                <span className="text-sm"><strong>{l.title || l.address || l.code}</strong> <span className="text-slate-500">{l.neighborhood || ''} · {money(l.price)} · nota {l.quality_score ?? '—'} · {l.views} views · {l.leads} leads</span><br /><span className="text-amber-700 text-xs font-semibold">{reason}</span></span>
                <button className={ghost} disabled={busy} onClick={() => void run(() => addTask('canal_pro', `Corrigir anúncio ${l.code}`, reason), 'Tarefa criada na Máquina de Vendas.')}>Criar tarefa</button>
              </div>
            ))}
          </div>
        </section>
      )}
      {tab === 'Relatórios' && <Reports leads={leads} listings={listings} tasks={tasks} posts={posts} />}
    </div>
  );
};

type Run = (fn: () => Promise<unknown>, okMsg?: string) => Promise<void>;

const Crm: React.FC<{ leads: SuiteLead[]; busy: boolean; run: Run }> = ({ leads, busy, run }) => {
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [origin, setOrigin] = useState('manual');
  const next = (s: LeadStage) => STAGES[Math.min(STAGES.findIndex((x) => x.key === s) + 1, 4)].key;
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="font-black mb-3">Novo lead</h2>
        <div className="grid md:grid-cols-4 gap-2">
          <input className={input} placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={input} placeholder="WhatsApp (11) 9..." value={phone} onChange={(e) => setPhone(e.target.value)} />
          <select className={input} value={origin} onChange={(e) => setOrigin(e.target.value)}>
            {['manual', 'canal_pro', 'teamer', 'linkedin', 'instagram', 'indicacao', 'plantao'].map((o) => <option key={o}>{o}</option>)}
          </select>
          <button className={btn} disabled={busy || name.trim().length < 2} onClick={() => void run(async () => { await addSuiteLead(name.trim(), phone.trim(), origin); setName(''); setPhone(''); }, 'Lead criado.')}>Adicionar</button>
        </div>
      </section>
      <section className="grid md:grid-cols-3 xl:grid-cols-4 gap-4">
        {STAGES.map(({ key, label }) => {
          const col = leads.filter((l) => l.stage === key);
          return (
            <div key={key} className={card}>
              <h3 className="font-black text-sm mb-2">{label} <span className="text-slate-400">({col.length})</span></h3>
              <div className="space-y-2">
                {col.map((l) => (
                  <div key={l.id} className="border border-slate-100 rounded-xl p-2.5">
                    <p className="text-sm font-bold">{l.name} {l.temperature === 'hot' ? '🔥' : ''}</p>
                    <p className="text-xs text-slate-500">{l.origin}{l.phone ? ` · ${l.phone}` : ''}{l.next_step ? ` · ${l.next_step} ${when(l.next_step_at)}` : ''}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {key !== 'sold' && key !== 'lost' && <button className={ghost} disabled={busy} onClick={() => void run(() => setLeadStage(l.id, next(key)))}>Avançar →</button>}
                      {key !== 'visit' && <button className={ghost} disabled={busy} onClick={() => void run(async () => { await setLeadStage(l.id, 'visit'); await addActivity(l.id, 'visit', `Visita com ${l.name}`, null); })}>Visita</button>}
                      {key !== 'proposal' && <button className={ghost} disabled={busy} onClick={() => void run(async () => { await setLeadStage(l.id, 'proposal'); await addActivity(l.id, 'proposal', `Proposta para ${l.name}`, null); })}>Proposta</button>}
                      {l.phone && !l.opt_out && <a className={ghost} target="_blank" rel="noreferrer" href={`https://wa.me/55${l.phone.replace(/\D/g, '').replace(/^55/, '')}`}>WhatsApp</a>}
                    </div>
                  </div>
                ))}
                {col.length === 0 && <p className="text-xs text-slate-400">Vazio</p>}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

const Agenda: React.FC<{ leads: SuiteLead[]; activities: LeadActivity[]; busy: boolean; run: Run }> = ({ leads, activities, busy, run }) => {
  const [leadId, setLeadId] = useState(''); const [kind, setKind] = useState('follow_up');
  const [title, setTitle] = useState(''); const [at, setAt] = useState('');
  const pending = activities.filter((a) => a.status === 'pending');
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="font-black mb-3">Agendar follow-up / visita / proposta</h2>
        <div className="grid md:grid-cols-5 gap-2">
          <select className={input} value={leadId} onChange={(e) => setLeadId(e.target.value)}>
            <option value="">Sem lead</option>
            {leads.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select className={input} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="follow_up">Follow-up</option><option value="visit">Visita</option>
            <option value="proposal">Proposta</option><option value="call">Ligação</option>
          </select>
          <input className={input} placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className={input} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} />
          <button className={btn} disabled={busy || !title.trim()} onClick={() => void run(async () => {
            const iso = at ? new Date(at).toISOString() : null;
            await addActivity(leadId || null, kind, title.trim(), iso);
            if (leadId) await setLeadNextStep(leadId, title.trim(), iso);
            setTitle('');
          }, 'Agendado.')}>Agendar</button>
        </div>
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Próximos passos dos leads</h2>
        {leads.length === 0 && <p className="text-sm text-slate-500">Nenhum lead com próximo passo datado.</p>}
        {leads.map((l) => (
          <div key={l.id} className="flex justify-between gap-2 border-b border-slate-100 py-2 text-sm">
            <span><strong>{l.name}</strong> — {l.next_step}</span>
            <span className={new Date(l.next_step_at as string).getTime() < Date.now() ? 'text-red-600 font-bold' : 'text-slate-500'}>{when(l.next_step_at)}</span>
          </div>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Atividades pendentes</h2>
        {pending.length === 0 && <p className="text-sm text-slate-500">Nenhuma atividade pendente.</p>}
        {pending.map((a) => (
          <div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-sm">
            <span><strong>{a.title}</strong> <span className="text-slate-500">{a.kind} · {when(a.scheduled_at)}</span></span>
            <span className="flex gap-1">
              <button className={ghost} disabled={busy} onClick={() => void run(() => setActivityStatus(a.id, 'done'), 'Feito.')}>Feito</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setActivityStatus(a.id, 'canceled'))}>Cancelar</button>
            </span>
          </div>
        ))}
      </section>
    </div>
  );
};

const Calculator: React.FC = () => {
  const [f, setF] = useState({ price: 9000000, obraPct: 45, atoPct: 8, curtoPct: 8, curtoN: 2, mensaisPct: 12, mensaisN: 39, anuaisPct: 12, anuaisN: 3, chavesPct: 5, commissionPct: 1.6, premioPct: 0 });
  const r = calcFlow(f);
  const num = (k: keyof typeof f, label: string, step = 'any') => (
    <label className="text-xs font-semibold text-slate-500">{label}
      <input className={input} type="number" step={step} value={f[k]} onChange={(e) => setF({ ...f, [k]: Number(e.target.value) })} />
    </label>
  );
  return (
    <section className={card}>
      <h2 className="font-black mb-1">Calculadora de fluxo e comissão</h2>
      <p className="text-xs text-slate-500 mb-4">Exemplo ilustrativo (45% obra / 55% quitação). Confira sempre a tabela oficial e a aprovação comercial antes de apresentar valor final.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {num('price', 'Preço do imóvel (R$)')}{num('obraPct', '% período obra')}{num('atoPct', 'Ato %')}
        {num('curtoPct', 'Curto prazo %')}{num('curtoN', 'Nº curto prazo', '1')}{num('mensaisPct', 'Mensais %')}
        {num('mensaisN', 'Nº mensais', '1')}{num('anuaisPct', 'Anuais %')}{num('anuaisN', 'Nº anuais', '1')}
        {num('chavesPct', 'Chaves %')}{num('commissionPct', 'Comissão %')}{num('premioPct', 'Prêmio %')}
      </div>
      {!r.ok && <p className="mt-3 text-sm font-semibold text-amber-700">Atenção: ato+curto+mensais+anuais+chaves = {r.obraSumPct.toFixed(2)}%, diferente dos {f.obraPct}% do período obra.</p>}
      <div className="mt-4 space-y-1 text-sm">
        {r.lines.map((l) => (
          <div key={l.label} className="flex justify-between border-b border-slate-100 py-1.5">
            <span>{l.label} ({l.pct}%)</span><span><strong>{money(l.total)}</strong>{l.n > 1 ? ` · ${l.n}x ${money(l.each)}` : ''}</span>
          </div>
        ))}
        <div className="flex justify-between py-1.5"><span>Período obra ({f.obraPct}%)</span><strong>{money(r.obraTotal)}</strong></div>
        <div className="flex justify-between py-1.5"><span>Quitação à vista/financiamento ({100 - f.obraPct}%)</span><strong>{money(r.quitacao)}</strong></div>
        <div className="flex justify-between py-1.5 text-indigo-700"><span>Comissão estimada ({f.commissionPct}%{f.premioPct ? ` + prêmio ${f.premioPct}%` : ''})</span><strong>{money(r.commission + r.premio)}</strong></div>
      </div>
    </section>
  );
};

const Scripts: React.FC<{ scripts: ScriptRow[]; leads: SuiteLead[]; busy: boolean; run: Run; setNotice: (s: string) => void }> = ({ scripts, leads, busy, run, setNotice }) => {
  const [vars, setVars] = useState({ nome: '', imovel: '', bairro: '', preco: '' });
  const [title, setTitle] = useState(''); const [body, setBody] = useState(''); const [category, setCategory] = useState('Meus scripts');
  const copy = async (text: string) => { await navigator.clipboard.writeText(text).catch(() => undefined); setNotice('Script copiado. Cole no WhatsApp e envie você mesmo, um a um.'); };
  const all = [...BUILTIN_SCRIPTS.map((s) => ({ ...s, id: '' })), ...scripts];
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="font-black mb-3">Preencher variáveis</h2>
        <div className="grid md:grid-cols-4 gap-2">
          <select className={input} value={vars.nome} onChange={(e) => setVars({ ...vars, nome: e.target.value })}>
            <option value="">Nome do lead</option>{leads.map((l) => <option key={l.id} value={l.name.split(' ')[0]}>{l.name}</option>)}
          </select>
          <input className={input} placeholder="Imóvel" value={vars.imovel} onChange={(e) => setVars({ ...vars, imovel: e.target.value })} />
          <input className={input} placeholder="Bairro" value={vars.bairro} onChange={(e) => setVars({ ...vars, bairro: e.target.value })} />
          <input className={input} placeholder="Preço" value={vars.preco} onChange={(e) => setVars({ ...vars, preco: e.target.value })} />
        </div>
      </section>
      <section className="grid md:grid-cols-2 gap-4">
        {all.map((s, i) => (
          <div key={s.id || i} className={card}>
            <p className="text-xs uppercase tracking-wide text-slate-400 font-bold">{s.category} · {s.channel}</p>
            <h3 className="font-black text-sm mt-1">{s.title}</h3>
            <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{fillScript(s.body, vars)}</p>
            <div className="flex gap-1 mt-3">
              <button className={ghost} onClick={() => void copy(fillScript(s.body, vars))}>Copiar</button>
              {s.id && <button className={ghost} disabled={busy} onClick={() => void run(() => deleteScript(s.id))}>Excluir</button>}
            </div>
          </div>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Novo script meu</h2>
        <div className="grid md:grid-cols-3 gap-2">
          <input className={input} placeholder="Categoria" value={category} onChange={(e) => setCategory(e.target.value)} />
          <input className={input} placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button className={btn} disabled={busy || !title.trim() || !body.trim()} onClick={() => void run(async () => { await addScript(category, title.trim(), body.trim(), 'whatsapp'); setTitle(''); setBody(''); }, 'Script salvo.')}>Salvar script</button>
        </div>
        <textarea className={`${input} mt-2`} rows={3} placeholder="Texto com {nome} {imovel} {bairro} {preco}, assinado René" value={body} onChange={(e) => setBody(e.target.value)} />
      </section>
    </div>
  );
};

const Radar: React.FC<{ posts: SocialPost[]; busy: boolean; run: Run }> = ({ posts, busy, run }) => {
  const [network, setNetwork] = useState('instagram'); const [title, setTitle] = useState('');
  const ideas = posts.filter((p) => p.status === 'idea' || p.status === 'approved');
  const published = [...posts].filter((p) => p.status === 'published').sort((a, b) => b.views - a.views);
  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="font-black mb-1">Radar de conteúdo — pauta do dia</h2>
        <p className="text-xs text-slate-500 mb-3">1 vídeo/dia, preço no título, CTA QUERO/WhatsApp. Carrossel limpo “Radar diário SP”, sem contato no card.</p>
        <div className="grid md:grid-cols-3 gap-2">
          <select className={input} value={network} onChange={(e) => setNetwork(e.target.value)}>
            {['instagram', 'tiktok', 'youtube', 'linkedin'].map((n) => <option key={n}>{n}</option>)}
          </select>
          <input className={input} placeholder="Pauta: bairro + preço + gancho" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button className={btn} disabled={busy || !title.trim()} onClick={() => void run(async () => { await addContentIdea(network, title.trim()); setTitle(''); }, 'Pauta registrada.')}>Adicionar pauta</button>
        </div>
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Fila de pautas</h2>
        {ideas.length === 0 && <p className="text-sm text-slate-500">Nenhuma pauta na fila.</p>}
        {ideas.map((p) => (
          <div key={p.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-sm">
            <span><strong>{p.title}</strong> <span className="text-slate-500">{p.network} · {p.status}</span></span>
            <span className="flex gap-1">
              {p.status === 'idea' && <button className={ghost} disabled={busy} onClick={() => void run(() => setPostStatus(p.id, 'approved'))}>Aprovar</button>}
              <button className={ghost} disabled={busy} onClick={() => void run(() => setPostStatus(p.id, 'published'), 'Marcado publicado.')}>Publicado</button>
            </span>
          </div>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Publicados por views</h2>
        {published.slice(0, 10).map((p) => (
          <div key={p.id} className="flex justify-between border-b border-slate-100 py-2 text-sm">
            <span>{p.title} <span className="text-slate-500">{p.network}</span></span><strong>{p.views} views</strong>
          </div>
        ))}
        {published.length === 0 && <p className="text-sm text-slate-500">Sem posts registrados ainda.</p>}
      </section>
    </div>
  );
};

const Reports: React.FC<{ leads: SuiteLead[]; listings: CanalProListing[]; tasks: MachineTask[]; posts: SocialPost[] }> = ({ leads, listings, tasks, posts }) => {
  const byStage = STAGES.map(({ key, label }) => [label, leads.filter((l) => l.stage === key).length] as const);
  const visits = leads.filter((l) => ['visit', 'proposal', 'sold'].includes(l.stage)).length;
  const proposals = leads.filter((l) => ['proposal', 'sold'].includes(l.stage)).length;
  const published = listings.filter((l) => l.status === 'published');
  const views = listings.reduce((s, l) => s + l.views, 0);
  const listingLeads = listings.reduce((s, l) => s + l.leads, 0);
  const avgScore = published.length ? published.reduce((s, l) => s + (l.quality_score ?? 0), 0) / published.length : 0;
  const download = (name: string, rows: Record<string, unknown>[]) => {
    const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    URL.revokeObjectURL(a.href);
  };
  const kpis: [string, string][] = [
    ['Leads no CRM', String(leads.length)],
    ['Chegaram a visita', `${visits}${leads.length ? ` (${Math.round((visits / leads.length) * 100)}%)` : ''}`],
    ['Chegaram a proposta', `${proposals}${visits ? ` (${Math.round((proposals / visits) * 100)}% das visitas)` : ''}`],
    ['Anúncios publicados', String(published.length)],
    ['Nota média Canal Pro', avgScore ? avgScore.toFixed(1) : '—'],
    ['Views / leads anúncios', `${views} / ${listingLeads}`],
    ['Tarefas abertas', String(tasks.filter((t) => t.status === 'pending' || t.status === 'approved').length)],
    ['Posts publicados', String(posts.filter((p) => p.status === 'published').length)],
  ];
  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map(([k, v]) => (
          <div key={k} className={card}><p className="text-xs uppercase tracking-wide text-slate-400 font-bold">{k}</p><p className="text-xl font-black mt-1">{v}</p></div>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Funil</h2>
        {byStage.map(([label, n]) => (
          <div key={label} className="flex items-center gap-3 text-sm py-1">
            <span className="w-28">{label}</span>
            <span className="h-3 bg-indigo-500 rounded" style={{ width: `${leads.length ? Math.max(2, (n / leads.length) * 60) : 2}%` }} />
            <strong>{n}</strong>
          </div>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-black mb-3">Exportar</h2>
        <div className="flex flex-wrap gap-2">
          <button className={ghost} onClick={() => download('leads.csv', leads.map((l) => ({ nome: l.name, telefone: l.phone, origem: l.origin, etapa: l.stage, proximo_passo: l.next_step, data: l.next_step_at })))}>Leads CSV</button>
          <button className={ghost} onClick={() => download('anuncios-canal-pro.csv', listings.map((l) => ({ codigo: l.code, titulo: l.title, bairro: l.neighborhood, preco: l.price, nota: l.quality_score, views: l.views, leads: l.leads, status: l.status })))}>Anúncios CSV</button>
          <button className={ghost} onClick={() => download('tarefas.csv', tasks.map((t) => ({ canal: t.channel, titulo: t.title, status: t.status, prioridade: t.priority })))}>Tarefas CSV</button>
        </div>
      </section>
    </div>
  );
};
