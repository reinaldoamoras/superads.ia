import React, { useEffect, useState } from 'react';
import {
  PROVIDERS, listIntegrations, listListings, listRuns, listTasks,
  listSocialAccounts, listSocialPosts, ensureIntegrations,
  setIntegrationStatus, setTaskStatus, addTask, importListings, addRun,
  type Integration, type CanalProListing, type MachineRun, type MachineTask,
  type SocialAccount, type SocialPost,
} from '../services/salesMachine';
import { WA_TEMPLATES, waLink, listWhatsAppQueue, addWhatsAppFollowUp, setWhatsAppStatus, setWhatsAppNextAction, type WhatsAppFollowUp } from '../services/whatsapp';

const card = 'bg-white border border-slate-200 rounded-2xl p-5 shadow-sm';
const btn = 'bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60';
const ghost = 'text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100';
const money = (v: number | null) => v == null ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const STATUS: Record<string, string> = { connected: 'Conectado', manual: 'Manual', pending: 'Pendente', blocked: 'Bloqueado', disconnected: 'Desconectado', published: 'Publicado', processing: 'Processando', unpublished: 'Não publicado', sold: 'Vendido' };

/** Máquina de vendas do René: Canal Pro, Órulo, redes, tarefas e rodadas.
 *  Mesmos dados no SuperBroker e no SuperAds (Supabase compartilhado). */
export const SalesMachine: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [listings, setListings] = useState<CanalProListing[]>([]);
  const [runs, setRuns] = useState<MachineRun[]>([]);
  const [tasks, setTasks] = useState<MachineTask[]>([]);
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [error, setError] = useState('');
  const [importText, setImportText] = useState('');
  const [runText, setRunText] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [waQueue, setWaQueue] = useState<WhatsAppFollowUp[]>([]);
  const [waName, setWaName] = useState('');
  const [waPhoneInput, setWaPhoneInput] = useState('');
  const [waTemplate, setWaTemplate] = useState('primeiro_contato');

  const load = async () => {
    try {
      const ints = await listIntegrations();
      if (ints.length < PROVIDERS.length) { await ensureIntegrations(ints); setIntegrations(await listIntegrations()); }
      else setIntegrations(ints);
      const [l, r, t, a, p] = await Promise.all([listListings(), listRuns(), listTasks(), listSocialAccounts(), listSocialPosts()]);
      setListings(l); setRuns(r); setTasks(t); setAccounts(a); setPosts(p); setWaQueue(await listWhatsAppQueue().catch(() => []));
    } catch (e) {
      setError('Tabelas da máquina ainda não criadas no Supabase. Rode a migration 202612140002_sales_machine.sql no SQL Editor. ' + (e instanceof Error ? e.message : ''));
    }
  };
  useEffect(() => { void load(); }, []);

  const published = listings.filter((l) => l.status === 'published');
  const lowScore = published.filter((l) => (l.quality_score ?? 10) < 9);
  const totalViews = listings.reduce((s, l) => s + l.views, 0);
  const totalLeads = listings.reduce((s, l) => s + l.leads, 0);
  const openTasks = tasks.filter((t) => t.status === 'pending' || t.status === 'approved');

  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Erro'); } finally { setBusy(false); } };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <header>
        <h1 className="text-2xl font-black text-slate-900">Máquina de Vendas</h1>
        <p className="text-sm text-slate-500">Canal Pro, Órulo, redes sociais e tarefas do dia — mesma base no SuperBroker e no SuperAds. Atualização manual/import, sem senha de terceiros.</p>
      </header>
      {error && <div className="bg-amber-50 border border-amber-300 text-amber-900 text-sm rounded-xl p-4">{error}</div>}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[['Anúncios Canal Pro', `${published.length} publicados`], ['Views / leads', `${totalViews} / ${totalLeads}`], ['Nota abaixo de 9', String(lowScore.length)], ['Tarefas abertas', String(openTasks.length)]].map(([k, v]) => (
          <div key={k} className={card}><p className="text-xs uppercase tracking-wide text-slate-400 font-bold">{k}</p><p className="text-xl font-black mt-1">{v}</p></div>
        ))}
      </section>

      <section className={card}>
        <h2 className="font-black mb-3">Integrações</h2>
        <div className="grid md:grid-cols-2 gap-2">
          {PROVIDERS.map((p) => {
            const it = integrations.find((i) => i.provider === p.key);
            return (
              <div key={p.key} className="flex items-center justify-between gap-2 border border-slate-100 rounded-xl px-3 py-2">
                <a className="text-sm font-semibold text-indigo-700 hover:underline" href={it?.url || p.url} target="_blank" rel="noreferrer">{p.label}</a>
                <span className="flex items-center gap-1">
                  <span className="text-xs text-slate-500">{STATUS[it?.status || 'manual'] || it?.status}</span>
                  {it && <button className={ghost} disabled={busy} onClick={() => void run(() => setIntegrationStatus(it.id, it.status === 'connected' ? 'manual' : 'connected'))}>{it.status === 'connected' ? 'Manual' : 'Conectado'}</button>}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-black mb-3">Imóveis cadastrados no Canal Pro</h2>
        {listings.length === 0 && <p className="text-sm text-slate-500">Nenhum anúncio importado ainda. Cole CSV/JSON abaixo (code,title,address,neighborhood,price,area_m2,quality_score,views,leads,status).</p>}
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400 text-xs uppercase"><th className="py-1">Código</th><th>Imóvel</th><th>Preço</th><th>Nota</th><th>Views</th><th>Leads</th><th>Status</th></tr></thead>
          <tbody>{listings.slice(0, 100).map((l) => (
            <tr key={l.id} className="border-t border-slate-100"><td className="py-1.5 font-mono text-xs">{l.code}</td><td>{l.title || l.address || '—'}{l.neighborhood ? ` · ${l.neighborhood}` : ''}</td><td>{money(l.price)}</td><td className={(l.quality_score ?? 10) < 9 ? 'text-red-600 font-bold' : ''}>{l.quality_score ?? '—'}</td><td>{l.views}</td><td>{l.leads}</td><td>{STATUS[l.status] || l.status}</td></tr>
          ))}</tbody></table></div>
        <textarea className="w-full border border-slate-300 rounded-lg p-3 text-xs mt-3" rows={4} placeholder="code,title,address,neighborhood,price,area_m2,quality_score,views,leads,status" value={importText} onChange={(e) => setImportText(e.target.value)} />
        <button className={btn + ' mt-2'} disabled={busy || !importText.trim()} onClick={() => void run(async () => { await importListings(importText); setImportText(''); })}>Importar anúncios</button>
      </section>


      <section className={card}>
        <h2 className="font-black mb-1">WhatsApp — leads e prospecção 1 a 1</h2>
        <p className="text-xs text-slate-500 mb-3">Sem disparo automático: o app prepara o texto assinado René, você abre o wa.me, envia e registra o resultado.</p>
        <div className="grid md:grid-cols-4 gap-2">
          <input className="border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="Nome do lead" value={waName} onChange={(e) => setWaName(e.target.value)} />
          <input className="border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="WhatsApp (11) 9..." value={waPhoneInput} onChange={(e) => setWaPhoneInput(e.target.value)} />
          <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={waTemplate} onChange={(e) => setWaTemplate(e.target.value)}>
            {WA_TEMPLATES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
          <button className={btn} disabled={busy || !waName.trim() || !waPhoneInput.trim()} onClick={() => void run(async () => { await addWhatsAppFollowUp(waName, waPhoneInput, 'manual', waTemplate); await addTask('whatsapp', `Follow-up WhatsApp: ${waName}`); setWaName(''); setWaPhoneInput(''); })}>Adicionar à fila</button>
        </div>
        {waQueue.length === 0 && <p className="text-sm text-slate-500 mt-3">Fila vazia. Adicione um lead acima.</p>}
        {waQueue.slice(0, 50).map((w) => (
          <div key={w.id} className="border-t border-slate-100 py-3">
            <p className="text-sm"><b>{w.name}</b> · {w.phone} · {w.origin} <span className="text-xs text-slate-400">({w.status})</span></p>
            <p className="text-xs text-slate-500 whitespace-pre-wrap mt-1">{w.message}</p>
            <p className="text-xs mt-1">Próxima ação: <b>{w.next_action || '—'}</b>{w.next_action_at ? ` · ${new Date(w.next_action_at).toLocaleDateString('pt-BR')}` : ''}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              <a className={ghost} href={waLink(w.phone, w.message)} target="_blank" rel="noreferrer">Abrir WhatsApp</a>
              <button className={ghost} onClick={() => void navigator.clipboard?.writeText(w.message)}>Copiar texto</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setWhatsAppStatus(w, 'sent'))}>Enviado</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setWhatsAppStatus(w, 'replied'))}>Respondeu</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setWhatsAppStatus(w, 'no_reply'))}>Sem resposta</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setWhatsAppStatus(w, 'opt_out'))}>Opt-out</button>
              <input type="date" className="border border-slate-300 rounded-lg px-2 py-1 text-xs" onChange={(e) => void run(() => setWhatsAppNextAction(w.id, w.next_action || 'Follow-up WhatsApp', e.target.value))} />
            </div>
          </div>
        ))}
      </section>

      <section className={card}>
        <h2 className="font-black mb-3">Tarefas da máquina</h2>
        {openTasks.length === 0 && <p className="text-sm text-slate-500">Sem tarefas abertas.</p>}
        {tasks.slice(0, 50).map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-2 border-t border-slate-100 py-2">
            <span className="text-sm"><b>[{t.channel}]</b> {t.title}{t.detail ? <span className="text-slate-500"> — {t.detail}</span> : null} <span className="text-xs text-slate-400">({t.status})</span></span>
            <span className="flex gap-1">
              <button className={ghost} disabled={busy} onClick={() => void run(() => setTaskStatus(t.id, 'approved'))}>Aprovar</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setTaskStatus(t.id, 'done'))}>Feito</button>
              <button className={ghost} disabled={busy} onClick={() => void run(() => setTaskStatus(t.id, 'blocked'))}>Bloqueado</button>
            </span>
          </div>
        ))}
        <div className="flex gap-2 mt-3">
          <input className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="Nova tarefa (ex.: aprovar troca Today/Handy)" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          <button className={btn} disabled={busy || !taskTitle.trim()} onClick={() => void run(async () => { await addTask('geral', taskTitle); setTaskTitle(''); })}>Adicionar</button>
        </div>
      </section>

      <section className={card}>
        <h2 className="font-black mb-3">Redes sociais</h2>
        {accounts.length === 0 && <p className="text-sm text-slate-500">Instagram @renee.superbroker · TikTok @renee.superbroker · YouTube @reneesuperbroker · LinkedIn René SuperBroker (cadastro de métricas na próxima sync).</p>}
        {accounts.map((a) => <p key={a.id} className="text-sm py-1 border-t border-slate-100"><b>{a.network}</b> {a.handle} — {a.followers ?? '—'} seguidores · {a.views_30d ?? '—'} views/30d</p>)}
        {posts.slice(0, 20).map((p) => <p key={p.id} className="text-sm py-1 border-t border-slate-100">{p.network}: {p.url ? <a className="text-indigo-700 hover:underline" href={p.url} target="_blank" rel="noreferrer">{p.title}</a> : p.title} — {p.views} views</p>)}
      </section>

      <section className={card}>
        <h2 className="font-black mb-3">Rodadas (08:31 máquina · 18:06 radar)</h2>
        {runs.slice(0, 10).map((r) => <div key={r.id} className="border-t border-slate-100 py-2 text-sm"><b>{r.run_date} · {r.kind}</b><pre className="whitespace-pre-wrap text-slate-600 mt-1">{r.summary}</pre></div>)}
        <textarea className="w-full border border-slate-300 rounded-lg p-3 text-xs mt-3" rows={4} placeholder="Cole o resumo da rodada do dia" value={runText} onChange={(e) => setRunText(e.target.value)} />
        <button className={btn + ' mt-2'} disabled={busy || !runText.trim()} onClick={() => void run(async () => { await addRun('morning', runText); setRunText(''); })}>Registrar rodada</button>
      </section>
    </div>
  );
};
