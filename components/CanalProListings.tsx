import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { listListings, importListings, type CanalProListing } from '../services/salesMachine';

const STATUS: Record<string,string> = { published:'Publicado', processing:'Processando', unpublished:'Não publicado', blocked:'Bloqueado', sold:'Vendido' };
const money = (v:number|null) => v==null ? '—' : v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});

/** Imóveis Canal Pro reais (canal_pro_listings) — visível no dashboard. */
export const CanalProListings: React.FC = () => {
  const [rows,setRows]=useState<CanalProListing[]>([]);
  const [q,setQ]=useState(''); const [status,setStatus]=useState('all'); const [sort,setSort]=useState('views');
  const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [msg,setMsg]=useState('');
  const [selected,setSelected]=useState<CanalProListing|null>(null); const [photo,setPhoto]=useState(0); const [importText,setImportText]=useState(''); const [showImport,setShowImport]=useState(false); const [busy,setBusy]=useState(false);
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
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{filtered.map(r=><article key={r.id} onClick={()=>{setSelected(r);setPhoto(0);}} className="cursor-pointer border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg bg-white">
      {r.photos?.[0]?<img src={r.photos[0]} alt={r.title||r.address||r.code} className="w-full h-44 object-cover"/>:<div className="w-full h-44 bg-slate-100 flex items-center justify-center text-slate-400 text-sm">Foto aguardando sincronização</div>}
      <div className="p-4 space-y-1"><p className="text-xs text-slate-400 font-mono">{r.code}{r.destaque?' ★ Destaque':''} · {STATUS[r.status]||r.status}</p>
      <h3 className="font-black leading-tight">{r.title||r.address||'Imóvel Canal Pro'}</h3><p className="text-xs text-slate-500">{r.address} {r.neighborhood?`· ${r.neighborhood}`:''}</p>
      <p className="text-lg font-black text-indigo-700">{money(r.price)}</p>
      <p className="text-xs text-slate-600">{r.area_m2?`${r.area_m2} m²`:''} {r.bedrooms?`· ${r.bedrooms} quartos`:''} {r.suites?`· ${r.suites} suítes`:''} {r.bathrooms?`· ${r.bathrooms} banh.`:''} {r.parking!=null?`· ${r.parking} vagas`:''}</p>
      <p className="text-xs text-slate-500">Nota {r.quality_score??'—'} · {r.views} views · {r.leads} leads</p></div></article>)}</div>
    {selected&&<div className="fixed inset-0 z-50 bg-black/70 overflow-y-auto p-4" onClick={()=>setSelected(null)}><div className="max-w-4xl mx-auto bg-white rounded-3xl overflow-hidden" onClick={e=>e.stopPropagation()}>
      {selected.photos?.length?<><img src={selected.photos[photo]} alt="" className="w-full max-h-[520px] object-cover"/><div className="flex gap-2 p-3 overflow-x-auto">{selected.photos.map((src,i)=><img key={i} src={src} onClick={()=>setPhoto(i)} className={`w-24 h-16 object-cover rounded-lg cursor-pointer ${i===photo?'ring-4 ring-indigo-500':''}`}/>)}</div></>:<div className="h-52 bg-slate-100 flex items-center justify-center text-slate-500">Fotos aguardando sincronização completa</div>}
      <div className="p-6 space-y-4"><div className="flex justify-between gap-3"><div><p className="text-xs font-mono text-slate-400">{selected.code} · {STATUS[selected.status]||selected.status}</p><h3 className="text-2xl font-black">{selected.title||selected.address}</h3><p className="text-slate-500">{selected.address} {selected.neighborhood}</p></div><button onClick={()=>setSelected(null)} className="text-2xl">×</button></div>
      <p className="text-3xl font-black text-indigo-700">{money(selected.price)}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">{[['Área',selected.area_m2?`${selected.area_m2} m²`:null],['Quartos',selected.bedrooms],['Suítes',selected.suites],['Banheiros',selected.bathrooms],['Vagas',selected.parking],['Condomínio',selected.condo?money(selected.condo):null],['IPTU',selected.iptu?money(selected.iptu):null],['Nota',selected.quality_score],['Views',selected.views],['Leads',selected.leads]].map(([k,v])=><div key={String(k)} className="bg-slate-50 rounded-xl p-3"><span className="block text-xs text-slate-400">{k}</span><b>{v??'—'}</b></div>)}</div>
      {selected.description&&<div><h4 className="font-black">Descrição completa</h4><p className="whitespace-pre-line text-sm text-slate-700">{selected.description}</p></div>}
      {!!selected.features?.length&&<div><h4 className="font-black">Características</h4><div className="flex flex-wrap gap-2 mt-2">{selected.features.map(f=><span key={f} className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">{f}</span>)}</div></div>}
      {(selected.public_url||selected.url)&&<a href={selected.public_url||selected.url||'#'} target="_blank" rel="noreferrer" className="inline-block bg-indigo-600 text-white font-bold px-5 py-3 rounded-xl">Abrir anúncio público</a>}
      </div></div></div>}
    {filtered.length>0&&<p className="text-xs text-slate-400">Mostrando {filtered.length} de {rows.length} imóveis.</p>}
  </section>;
};
