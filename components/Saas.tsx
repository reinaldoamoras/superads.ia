import React, { useEffect, useState } from 'react';
import {
  fetchPlans, mySubscription, startCheckout, checkoutConfigured, brl,
  saveOnboarding, currentProfile, fetchAdminMetrics, fetchProof,
  type Plan, type AdminMetrics, type ProofMetrics,
} from '../services/saas';

const card = 'sb-card p-6 text-slate-200';
const h2 = 'text-3xl font-extrabold text-white';
const sub = 'text-slate-400 text-sm mt-1';
const btn = 'sb-cta disabled:opacity-50 font-extrabold py-3 px-5 rounded-xl w-full';
const input = 'w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500';
const kpi = (label: string, value: React.ReactNode, hint?: string) => (
  <div className={card} key={label}>
    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">{label}</p>
    <p className="text-3xl font-black text-white mt-1">{value}</p>
    {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
  </div>
);

// ------------------------------------------------------------------- planos
export const SaasPlans: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [current, setCurrent] = useState<string>('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  useEffect(() => {
    fetchPlans().then(setPlans).catch(() => setPlans([]));
    mySubscription().then((s) => setCurrent(s?.plan_id || s?.plan || '')).catch(() => {});
  }, []);
  const choose = async (plan: Plan) => {
    setBusy(plan.id); setMsg('');
    try {
      const url = await startCheckout(plan);
      if (url) window.open(url, '_blank', 'noopener');
      else setMsg(`Intenção registrada no plano ${plan.name}. Checkout Kiwify ainda em configuração — nenhuma cobrança foi feita. Avisaremos quando abrir.`);
    } finally { setBusy(''); }
  };
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className={h2}>Planos SuperBroker + SuperAds</h2>
        <p className={sub}>Uma assinatura, os dois apps, mesma conta e mesmos dados. Sem promessa de lead ou venda: a plataforma organiza prospecção, anúncios, follow-up e prova de resultado.</p>
        {current && <p className="text-emerald-400 text-sm mt-2">Seu plano atual: <strong>{current}</strong></p>}
      </div>
      {msg && <p className="bg-amber-900/30 border border-amber-700 text-amber-200 rounded-xl p-4 text-sm">{msg}</p>}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map((p) => (
          <div key={p.id} className={`${card} flex flex-col ${p.id === 'pro' ? 'ring-2 ring-[#c9a227]/70 md:-translate-y-2' : ''}`}>
            {p.id === 'pro' && <span className="text-[10px] font-black uppercase tracking-widest text-[#e8c766]">Mais escolhido</span>}
            <h3 className="text-xl font-black text-white mt-1">{p.name}</h3>
            <p className="mt-3"><span className="text-4xl font-black text-white">{brl(p.price_cents)}</span>
              <span className="text-slate-400 text-sm">/mês</span></p>
            <ul className="mt-4 space-y-2 text-sm flex-1">
              {p.features.map((f) => <li key={f}>✓ {f}</li>)}
            </ul>
            <button className={`${btn} mt-6`} disabled={busy === p.id || p.price_cents === 0}
              onClick={() => void choose(p)}>
              {p.price_cents === 0 ? 'Plano atual do beta'
                : busy === p.id ? 'Registrando…'
                : checkoutConfigured(p) ? `Assinar ${p.name}` : 'Quero este plano'}
            </button>
            {p.price_cents > 0 && !checkoutConfigured(p) &&
              <p className="text-[11px] text-slate-500 mt-2 text-center">Checkout em configuração · sem cobrança agora</p>}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">Cancele quando quiser pelo canal de suporte. Créditos IA não acumulam entre meses. Valores de lançamento podem mudar para novas assinaturas.</p>
    </div>
  );
};

// --------------------------------------------------------------- onboarding
export const Onboarding: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const [form, setForm] = useState({ display_name: '', whatsapp: '', creci: '', city: 'São Paulo', neighborhoods: '', focus: 'venda', terms: false });
  const [error, setError] = useState(''); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => {
    currentProfile().then((p: any) => {
      if (p) setForm((f) => ({ ...f, display_name: p.display_name || '', whatsapp: p.whatsapp || '',
        creci: p.creci || '', city: p.city || f.city, neighborhoods: p.neighborhoods || '', focus: p.focus || 'venda' }));
    }).catch(() => {});
  }, []);
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.terms) { setError('Aceite os Termos e a Política de Privacidade para continuar.'); return; }
    setBusy(true); setError('');
    try { await saveOnboarding(form); setDone(true); onDone?.(); }
    catch (err: any) { setError(err?.message || 'Não foi possível salvar. Rode a migration 006 e tente de novo.'); }
    finally { setBusy(false); }
  };
  if (done) return (
    <div className={`${card} max-w-2xl mx-auto text-center space-y-3`}>
      <h2 className={h2}>Conta pronta, corretor ✓</h2>
      <p className={sub}>Próximos passos: importe seus anúncios, cadastre o primeiro lead e monte a fila de WhatsApp 1 a 1.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className={`${card} max-w-2xl mx-auto space-y-4`}>
      <div><h2 className={h2}>Onboarding do corretor</h2>
        <p className={sub}>2 minutos para a máquina trabalhar com a sua praça, seu nome comercial e seu WhatsApp.</p></div>
      <input className={input} placeholder="Nome comercial (como o cliente te conhece)" value={form.display_name}
        onChange={(e) => set('display_name', e.target.value)} required />
      <div className="grid md:grid-cols-2 gap-3">
        <input className={input} placeholder="WhatsApp (11) 9xxxx-xxxx" value={form.whatsapp}
          onChange={(e) => set('whatsapp', e.target.value)} required />
        <input className={input} placeholder="CRECI (ou estagiário + responsável)" value={form.creci}
          onChange={(e) => set('creci', e.target.value)} />
        <input className={input} placeholder="Cidade" value={form.city} onChange={(e) => set('city', e.target.value)} />
        <select className={input} value={form.focus} onChange={(e) => set('focus', e.target.value)}>
          <option value="venda">Foco: venda</option><option value="lancamentos">Foco: lançamentos</option>
          <option value="usados">Foco: usados</option><option value="locacao">Foco: locação</option>
          <option value="investimento">Foco: investimento</option>
        </select>
      </div>
      <input className={input} placeholder="Bairros que você trabalha (ex.: Paraíso, Moema, Itaim Bibi)"
        value={form.neighborhoods} onChange={(e) => set('neighborhoods', e.target.value)} />
      <label className="flex gap-3 text-sm text-slate-300">
        <input type="checkbox" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} className="mt-1" />
        <span>Li e aceito os Termos de Uso e a Política de Privacidade, incluindo o aviso de que IA pode errar e nenhum resultado de lead/venda é garantido.</span>
      </label>
      {error && <p className="text-red-300 text-sm bg-red-900/20 border border-red-800 rounded-xl p-3">{error}</p>}
      <button className={btn} disabled={busy}>{busy ? 'Salvando…' : 'Concluir onboarding'}</button>
    </form>
  );
};

// --------------------------------------------------------- prova lead/venda
export const ProofDashboard: React.FC = () => {
  const [m, setM] = useState<ProofMetrics | null>(null);
  useEffect(() => { fetchProof().then(setM).catch(() => setM(null)); }, []);
  if (!m) return <p className="text-slate-400">Carregando sua prova de resultado…</p>;
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div><h2 className={h2}>Prova de resultado</h2>
        <p className={sub}>Seus números reais da operação — é isso que sustenta renovação e indicação. Sem dado inventado: etapa vazia aparece zerada.</p></div>
      <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpi('Leads', m.leads)}{kpi('Contatados', m.contacted)}{kpi('Visitas', m.visits)}
        {kpi('Propostas', m.proposals)}{kpi('Vendas', m.sold)}
        {kpi('VGV vendido', brl(Math.round(m.salesValue * 100)))}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {kpi('Lead → visita', `${m.leadToVisit}%`)}{kpi('Visita → proposta', `${m.visitToProposal}%`)}
        {kpi('Proposta → venda', `${m.proposalToSale}%`)}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className={card}>
          <h3 className="font-black text-white mb-3">Leads por origem</h3>
          {m.byOrigin.length === 0 && <p className="text-sm text-slate-400">Nenhum lead ainda. Cadastre o primeiro na Central do Corretor.</p>}
          {m.byOrigin.map((o) => (
            <div key={o.origin} className="flex justify-between text-sm py-1.5 border-b border-slate-800">
              <span>{o.origin}</span><span>{o.leads} leads · {o.sold} vendas</span>
            </div>))}
        </div>
        <div className={card}>
          <h3 className="font-black text-white mb-3">Anúncios e WhatsApp</h3>
          <div className="text-sm space-y-2">
            <p>Anúncios sincronizados: <strong className="text-white">{m.listings}</strong> · views {m.listingsViews} · leads {m.listingsLeads}
              {m.avgScore !== null && <> · nota média {m.avgScore}</>}</p>
            <p>WhatsApp enviados (1 a 1): <strong className="text-white">{m.whatsappSent}</strong> · respostas {m.whatsappReplied}</p>
            <p className="text-slate-400">Registre visita, proposta e venda no CRM para a prova fechar o ciclo.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------------- admin
export const AdminMetricsPage: React.FC = () => {
  const [m, setM] = useState<AdminMetrics | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetchAdminMetrics().then(setM)
      .catch((e: any) => setError(e?.message || 'Sem acesso admin.'));
  }, []);
  if (error) return (
    <div className={`${card} max-w-2xl mx-auto space-y-2`}>
      <h2 className={h2}>Admin SaaS</h2>
      <p className="text-sm text-slate-300">Acesso restrito ao dono da plataforma (role admin no banco). {error}</p>
      <p className="text-xs text-slate-500">Para liberar: rode a migration 006 e promova seu perfil a admin no SQL Editor.</p>
    </div>);
  if (!m) return <p className="text-slate-400">Carregando métricas…</p>;
  const churn = m.subscriptions_active + m.subscriptions_canceled_30d > 0
    ? Math.round((m.subscriptions_canceled_30d / (m.subscriptions_active + m.subscriptions_canceled_30d)) * 1000) / 10 : 0;
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div><h2 className={h2}>Admin SaaS — MRR e usuários</h2>
        <p className={sub}>Receita recorrente real das assinaturas ativas. Intenção de checkout não é venda.</p></div>
      <div className="grid md:grid-cols-3 xl:grid-cols-4 gap-4">
        {kpi('MRR', brl(Math.round(Number(m.mrr_cents))), 'assinaturas ativas')}
        {kpi('Assinantes ativos', m.subscriptions_active, `${m.subscriptions_past_due} em atraso`)}
        {kpi('Usuários', m.users_total, `+${m.users_7d} em 7d · +${m.users_30d} em 30d`)}
        {kpi('Onboarding concluído', m.onboarding_completed)}
        {kpi('Intenções checkout 30d', m.checkout_intents_30d)}
        {kpi('Cancelamentos 30d', m.subscriptions_canceled_30d, `churn aprox. ${churn}%`)}
        {kpi('Leads na base', m.leads_total, `${m.sales_total} vendas registradas`)}
        {kpi('Gerações IA 30d', m.generations_30d)}
      </div>
      <div className={card}>
        <h3 className="font-black text-white mb-3">Assinantes por plano</h3>
        {Object.keys(m.plans_breakdown || {}).length === 0 &&
          <p className="text-sm text-slate-400">Nenhuma assinatura ativa ainda — meta: primeiros pagantes do beta.</p>}
        {Object.entries(m.plans_breakdown || {}).map(([plan, n]) => (
          <div key={plan} className="flex justify-between text-sm py-1.5 border-b border-slate-800">
            <span>{plan}</span><strong className="text-white">{n}</strong>
          </div>))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------- termos/LGPD
export const LegalPage: React.FC = () => (
  <div className={`${card} max-w-3xl mx-auto space-y-5 text-sm leading-relaxed`}>
    <div><h2 className={h2}>Termos de Uso e Privacidade</h2>
      <p className={sub}>Versão 2026-12-14 · SuperBroker IA + SuperAds IA</p></div>
    {[
      ['1. O serviço', 'Plataforma de apoio ao corretor: CRM, máquina de vendas, anúncios, scripts, radar de conteúdo e IA generativa. Não somos imobiliária, não intermediamos a transação e não garantimos lead, visita, proposta ou venda.'],
      ['2. Conta e responsabilidade', 'Você é responsável pelos dados que cadastra, pela autorização para anunciar imóveis de terceiros, pelo cumprimento do CRECI, do Código de Defesa do Consumidor e das regras de cada portal/rede social. Não envie spam nem disparo em massa: o WhatsApp da plataforma é 1 a 1, enviado por você.'],
      ['3. IA', 'Conteúdo gerado por IA pode conter erros. Revise preço, metragem, disponibilidade, condições de pagamento e qualquer documento antes de enviar ao cliente ou publicar.'],
      ['4. Planos e pagamento', 'Assinatura mensal via checkout externo (Kiwify). A ativação ocorre após confirmação do pagamento. Créditos IA são mensais e não acumulam. Cancelamento encerra a renovação; o acesso segue até o fim do período pago. Reembolso conforme a política do checkout e a legislação aplicável.'],
      ['5. Dados pessoais (LGPD)', 'Tratamos dados da conta (nome, e-mail, WhatsApp, CRECI), imóveis, leads que você cadastra e registros de uso para operar o serviço. Você é controlador dos dados dos seus leads; nós atuamos como operador. Não vendemos dados pessoais.'],
      ['6. Segurança e retenção', 'Acesso por login, isolamento por usuário no banco (RLS) e chave de IA somente no servidor. Mantemos os dados enquanto a conta estiver ativa; você pode pedir exportação ou exclusão pelo suporte, respeitadas obrigações legais de guarda.'],
      ['7. Uso proibido', 'É proibido tentar acessar dados de outro usuário, burlar limites de créditos, publicar anúncio sem autorização, usar dados comprados para prospecção em massa ou violar regras de portais e redes sociais.'],
      ['8. Alterações', 'Podemos atualizar estes termos; a versão vigente fica nesta página e mudanças relevantes são avisadas no app ou por e-mail.'],
    ].map(([title, body]) => (
      <section key={title}><h3 className="font-black text-white">{title}</h3><p className="mt-1">{body}</p></section>
    ))}
  </div>
);

// ------------------------------------------------------------------ landing
export const LandingPage: React.FC<{ onStart?: () => void }> = ({ onStart }) => (
  <div className="min-h-screen sb-hero text-slate-200">
    <div className="max-w-6xl mx-auto px-6 py-16 space-y-14">
      <header className="text-center space-y-5">
        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-[#e8c766]">SuperBroker IA + SuperAds IA</p>
        <h1 className="text-4xl md:text-6xl font-black text-white leading-tight">
          A máquina de vendas do corretor,<br /><span className="sb-gold">numa conta só.</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Anúncios, CRM, WhatsApp 1 a 1, radar de conteúdo, scripts, calculadora de fluxo
          e prova de resultado — operando com os seus dados reais, todos os dias.
        </p>
        <button onClick={onStart} className="sb-cta font-black py-4 px-10 rounded-2xl text-base">
          Criar conta e começar
        </button>
        <p className="text-xs text-slate-500">Beta aberto · sem promessa de venda · cancele quando quiser</p>
      </header>
      <section className="grid md:grid-cols-3 gap-4">
        {[
          ['Anúncio que trabalha', 'Seus imóveis sincronizados com foto, nota, views e leads. Alerta quando a nota cai ou o anúncio para de gerar contato.'],
          ['Follow-up sem esquecer', 'Pipeline novo → visita → proposta → vendido, fila de WhatsApp 1 a 1 com script pronto e próxima ação agendada.'],
          ['Prova, não achismo', 'Conversão por origem, visita, proposta e venda. Você enxerga o que gera resultado e corta o que não gera.'],
        ].map(([t, b]) => (
          <div key={t} className={card}><h3 className="font-black text-white text-lg">{t}</h3><p className="text-sm mt-2">{b}</p></div>
        ))}
      </section>
      <section className={`${card} text-center space-y-3`}>
        <h2 className="text-2xl font-black text-white">Feito com operação real</h2>
        <p className="text-sm max-w-2xl mx-auto">
          Nasceu dentro de uma operação de Zona Sul de São Paulo: plantão, portal, rede social e
          prospecção diária. O que não funciona na rua não entra no produto.
        </p>
        <button onClick={onStart} className="bg-white text-slate-950 font-black py-3 px-8 rounded-xl">Ver planos</button>
      </section>
      <footer className="text-center text-xs text-slate-500">
        Termos e privacidade disponíveis dentro do app · IA pode errar, revise antes de publicar
      </footer>
    </div>
  </div>
);
