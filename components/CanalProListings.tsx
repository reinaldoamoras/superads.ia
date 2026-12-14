import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { listListings, importListings, type CanalProListing } from '../services/salesMachine';

const STATUS: Record<string,string> = { published:'Publicado', processing:'Processando', unpublished:'Não publicado', blocked:'Bloqueado', sold:'Vendido' };
const money = (v:number|null) => v==null ? '—' : v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});

/** Imóveis Canal Pro reais (canal_pro_listings) — visível no dashboard. */
export const CanalProListings: React.FC = () => {
  const [rows,setRows]=useState<CanalProListing[]>([]);
  const [q,setQ]=useState(''); const [status,setStatus]=useState('all'); const [sort,setSort]=useState('views');
  const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [msg,setMsg]=useState('');
  const [importText,setImportText]=useState(''); const [showImport,setShowImport]=useState(false); const [busy,setBusy]=useState(false);
  const load=useCallback(async()=>{ setLoading(true); try{ setRows(await listListings()); setError(''); }catch(e){ setError(e instanceof Error?e.message:'Erro ao carregar imóveis Canal Pro'); } finally{ setLoading(false);} },[]);
  useEffect(()=>{void load();},[load]);
  const filtered=useMemo(()=>{ const s=q.trim().toLowerCase();
    const out=rows.filter(r=>(status==='all'||r.status===status)&&(!s||[r.code,r.title,r.address,r.neighborhood].filter(Boolean).join(' ').toLowerCase().includes(s)));
    return [...out].sort((a,b)=> sort==='price'?(b.price??0)-(a.price??0):sort==='score'?(b.quality_score??0)-(a.quality_score??0):sort==='leads'?b.leads-a.leads:b.views-a.views);
  },[rows,q,status,sort]);
  const published=rows.filter(r=>r.status==='published').length;
  const doImport=async(text:string)=>{ if(!text.trim())return; setBusy(true); try{ const n=await importListings(text); setMsg(`${n} anúncio(s) importado(s)/atualizado(s).`); setImportText(''); await load(); }catch(e){ setError(e instanceof Error?e.message:'Erro na importação'); } finally{setBusy(false);} };
  return <section className="bg-white text-slate-900 rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-xl font-black">Imóveis Canal Pro</h2>
      <p className="text-sm text-slate-500">{loading?'Carregando…':`${rows.length} no app · ${published} publicados · ${rows.reduce((s,r)=>s+r.views,0)} views · ${rows.reduce((s,r)=>s+r.leads,0)} leads`}</p></div>
      <div className="flex gap-2"><button className="text-xs font-bold px-3 py-2 rounded-lg border border-slate-300" onClick={()=>void load()}>Atualizar</button>
      <button className="text-xs font-bold px-3 py-2 rounded-lg bg-indigo-600 text-white" onClick={()=>setShowImport(!showImport)}>Importar CSV/JSON</button></div>
    </div>
    {error&&<p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
    {msg&&<p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3">{msg}</p>}
    {showImport&&<div className="space-y-2 border border-slate-200 rounded-xl p-3">
      <p className="text-xs text-slate-500">Colunas: code,title,address,neighborhood,price,area_m2,quality_score,views,leads,status,destaque,url. Código existente é atualizado, não duplicado.</p>
      <input type="file" accept=".csv,.json,.txt" className="text-sm" onChange={e=>{const f=e.target.files?.[0]; if(f) void f.text().then(doImport);}} />
      <textarea className="w-full border border-slate-300 rounded-lg p-3 text-xs" rows={4} placeholder="Cole CSV ou JSON dos anúncios" value={importText} onChange={e=>setImportText(e.target.value)} />
      <button disabled={busy||!importText.trim()} className="bg-indigo-600 text-white text-sm font-bold px-4 py-2 rounded-lg disabled:opacity-50" onClick={()=>void doImport(importText)}>{busy?'Importando…':'Importar colado'}</button>
    </div>}
    <div className="grid md:grid-cols-3 gap-2">
      <input className="border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="Buscar código, imóvel, rua ou bairro" value={q} onChange={e=>setQ(e.target.value)} />
      <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="all">Todos os status</option>{Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </select>
      <select className="border border-slate-300 rounded-lg px-3 py-2 text-sm" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="views">Mais views</option><option value="leads">Mais leads</option><option value="score">Maior nota</option><option value="price">Maior preço</option>
      </select>
    </div>
    {!loading&&rows.length===0&&<p className="text-sm text-slate-500">Nenhum imóvel Canal Pro importado para esta conta ainda. Use Importar CSV/JSON ou aguarde a sincronização da máquina de vendas.</p>}
    {!loading&&rows.length>0&&filtered.length===0&&<p className="text-sm text-slate-500">Nenhum imóvel bate com a busca/filtro.</p>}
    <div className="overflow-x-auto"><table className="w-full text-sm min-w-[720px]">
      <thead><tr className="text-left text-slate-400 text-xs uppercase"><th className="py-2">Código</th><th>Imóvel</th><th>Preço</th><th>Área</th><th>Nota</th><th>Views</th><th>Leads</th><th>Status</th></tr></thead>
      <tbody>{filtered.map(r=><tr key={r.id} className="border-t border-slate-100">
        <td className="py-2 font-mono text-xs">{r.code}{r.destaque?' ★':''}</td>
        <td><b>{r.title||r.address||'—'}</b>{r.address&&r.title?<span className="block text-xs text-slate-500">{r.address}</span>:null}{r.neighborhood?<span className="block text-xs text-slate-500">{r.neighborhood}</span>:null}</td>
        <td>{money(r.price)}</td><td>{r.area_m2?`${r.area_m2} m²`:'—'}</td>
        <td className={(r.quality_score??10)<9?'text-red-600 font-bold':''}>{r.quality_score??'—'}</td>
        <td>{r.views}</td><td>{r.leads}</td><td>{STATUS[r.status]||r.status}</td></tr>)}</tbody>
    </table></div>
    {filtered.length>0&&<p className="text-xs text-slate-400">Mostrando {filtered.length} de {rows.length} imóveis.</p>}
  </section>;
};
