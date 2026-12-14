
import React, { useState } from 'react';
import { AffiliateTransaction, AppView } from '../types';
import { generateAffiliatePitch } from '../services/geminiService';
import { Users, DollarSign, Copy, Share2, TrendingUp, Download, Gift, ArrowRight, Wallet, CheckCircle2, Instagram, Youtube, MessageCircle, Sparkles, Loader2, FileSpreadsheet, UploadCloud, Mail, X, Zap, Link, Key, Check, Plug, Server, Edit3, Type, ArrowLeft } from 'lucide-react';

interface AffiliatesProps {
    showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
    onNavigate?: (view: AppView) => void;
}

const MOCK_TRANSACTIONS: AffiliateTransaction[] = [
  { id: '1', type: 'COMMISSION', amount: 150.00, date: '2024-03-15', description: 'Comissão - Plano Enterprise (Empresa A)', status: 'COMPLETED' },
  { id: '2', type: 'COMMISSION', amount: 45.00, date: '2024-03-14', description: 'Comissão - Recarga (Empresa B)', status: 'COMPLETED' },
  { id: '3', type: 'WITHDRAWAL', amount: -500.00, date: '2024-03-10', description: 'Saque PIX', status: 'COMPLETED' },
  { id: '4', type: 'COMMISSION', amount: 150.00, date: '2024-03-08', description: 'Comissão - Plano Enterprise (Empresa C)', status: 'COMPLETED' },
];

type IntegrationProvider = 'NATIVE' | 'MAILCHIMP' | 'ACTIVE_CAMPAIGN' | 'WHATSAPP';

export const Affiliates: React.FC<AffiliatesProps> = ({ showNotification, onNavigate }) => {
  const [balance, setBalance] = useState(1250.00);
  const [affiliateCode, setAffiliateCode] = useState('JOAO10');
  const [copied, setCopied] = useState(false);
  
  // AI Generator State (Social)
  const [pitchAudience, setPitchAudience] = useState('');
  const [pitchPlatform, setPitchPlatform] = useState<'INSTAGRAM' | 'YOUTUBE' | 'WHATSAPP'>('INSTAGRAM');
  const [generatedPitch, setGeneratedPitch] = useState('');
  const [generating, setGenerating] = useState(false);

  // Bulk Upload State (Wizard)
  const [bulkStep, setBulkStep] = useState(1); // 1: Upload, 2: Provider, 3: Message, 4: Done
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Message Configuration State
  const [messageSubject, setMessageSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [writingEmail, setWritingEmail] = useState(false);

  // Integration State
  const [selectedProvider, setSelectedProvider] = useState<IntegrationProvider>('NATIVE');
  const [apiKey, setApiKey] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://superads.ai/invite/${affiliateCode}`);
    setCopied(true);
    if(showNotification) showNotification('Link de afiliado copiado!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGeneratePitch = async () => {
      if (!pitchAudience) return;
      setGenerating(true);
      try {
        const pitch = await generateAffiliatePitch(pitchAudience, pitchPlatform);
        setGeneratedPitch(pitch);
      } catch (e) {
          if(showNotification) showNotification('Erro ao gerar texto. Tente novamente.', 'error');
      } finally {
          setGenerating(false);
      }
  };

  const handleAiWriteMessage = async () => {
    setWritingEmail(true);
    try {
        // Use a generic audience if none set for the pitch
        const audience = pitchAudience || "Donos de Pequenas Empresas e Empreendedores";
        
        // Determine platform based on provider selection
        const targetPlatform = selectedProvider === 'WHATSAPP' ? 'WHATSAPP' : 'EMAIL';
        
        const result = await generateAffiliatePitch(audience, targetPlatform);
        
        if (targetPlatform === 'EMAIL') {
             // Simple parsing since we asked AI to separate with "---"
            const parts = result.split('---');
            if (parts.length > 1) {
                const subjectLine = parts[0].replace('Assunto:', '').trim();
                const bodyText = parts[1].trim();
                setMessageSubject(subjectLine);
                setMessageBody(bodyText);
            } else {
                setMessageBody(result);
                setMessageSubject("Convite Especial: SuperAds IA");
            }
        } else {
            // WhatsApp format
            setMessageSubject("Disparo WhatsApp #" + Math.floor(Math.random()*1000)); // Internal name
            setMessageBody(result);
        }

        if(showNotification) showNotification('Texto gerado com sucesso!', 'success');
    } catch (e) {
        if(showNotification) showNotification('Erro ao escrever mensagem.', 'error');
    } finally {
        setWritingEmail(false);
    }
  };

  const handleWithdraw = () => {
      if (balance < 100) {
          if(showNotification) showNotification("Saldo mínimo para saque: R$ 100,00", 'error');
          return;
      }
      if (confirm(`Confirmar saque de R$ ${balance.toFixed(2)} via PIX?`)) {
          setBalance(0);
          if(showNotification) showNotification("Saque solicitado! O valor cairá em até 24h.", 'success');
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setBulkFile(e.target.files[0]);
          setIsConnected(false); 
          setBulkStep(2); // Move to next step
          if(showNotification) showNotification(`Arquivo "${e.target.files[0].name}" carregado.`, 'info');
      }
  };

  const handleConnectIntegration = () => {
      if (selectedProvider !== 'NATIVE' && !apiKey) {
          if(showNotification) showNotification("Insira a Chave API para conectar.", 'error');
          return;
      }
      setIsConnecting(true);
      setTimeout(() => {
          setIsConnecting(false);
          setIsConnected(true);
          if(showNotification) showNotification("Integração validada com sucesso!", 'success');
          // Auto advance if connected? No, user might want to check status.
      }, 1500);
  };

  const handleBulkSend = () => {
      if (!bulkFile) return;
      if (!messageSubject || !messageBody) {
          if(showNotification) showNotification("Por favor, configure o assunto e a mensagem.", 'error');
          return;
      }

      setBulkProcessing(true);
      
      // Simulate processing
      let progress = 0;
      const interval = setInterval(() => {
          progress += 5;
          setUploadProgress(progress);
          if (progress >= 100) {
              clearInterval(interval);
              setBulkProcessing(false);
              setBulkStep(4); // Done
              setUploadProgress(0);
              if(showNotification) showNotification(`Disparo concluído via ${selectedProvider === 'NATIVE' ? 'SuperAds Mail' : selectedProvider}!`, 'success');
          }
      }, 150);
  };

  const resetBulkFlow = () => {
      setBulkStep(1);
      setBulkFile(null);
      setIsConnected(false);
      setApiKey('');
      setUploadProgress(0);
      setMessageSubject('');
      setMessageBody('');
  };

  const applyTemplate = (type: 'FORMAL' | 'PERSUASIVE') => {
      if (type === 'FORMAL') {
          setMessageSubject("Proposta de Parceria Comercial - SuperAds");
          setMessageBody("Prezado(a) {nome},\n\nGostaria de apresentar uma oportunidade de otimização para suas campanhas de marketing.\n\nA SuperAds IA utiliza inteligência artificial para maximizar seu ROI.\n\nAcesse: https://superads.ai/invite/JOAO10\n\nAtenciosamente,\nJoão Paulo");
      } else {
          setMessageSubject("🚀 Multiplique suas vendas com IA agora!");
          setMessageBody("Oi {nome}!\n\nCansado de perder dinheiro com anúncios que não convertem?\n\nConheça a SuperAds IA: a ferramenta que cria, gerencia e otimiza tudo para você.\n\nTeste grátis aqui: https://superads.ai/invite/JOAO10");
      }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
           <h1 className="text-2xl font-bold text-white mb-2">Programa de Parceiros</h1>
           <p className="text-slate-400 text-sm">Indique o SuperAds e ganhe até 30% de comissão recorrente.</p>
        </div>
        <div className="hidden md:block">
            <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/30 flex items-center gap-1">
                <Gift size={12} /> Nível: Gold (30%)
            </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-2xl border border-indigo-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Wallet size={64} /></div>
              <p className="text-slate-400 text-xs font-bold uppercase mb-1">Saldo Disponível</p>
              <h2 className="text-3xl font-bold text-white mb-4">R$ {balance.toFixed(2)}</h2>
              <button 
                onClick={handleWithdraw}
                className="bg-white text-indigo-900 text-xs font-bold py-2 px-4 rounded-lg hover:bg-slate-200 transition-colors w-full md:w-auto shadow-lg"
              >
                  Solicitar Saque PIX
              </button>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><TrendingUp size={20} /></div>
                  <span className="text-slate-400 text-xs font-bold uppercase">Conversão</span>
              </div>
              <h3 className="text-2xl font-bold text-white">4.8%</h3>
              <p className="text-xs text-slate-500 mt-1">214 cliques • 10 assinaturas</p>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex flex-col justify-center">
               <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Users size={20} /></div>
                  <span className="text-slate-400 text-xs font-bold uppercase">Indicações Ativas</span>
              </div>
              <h3 className="text-2xl font-bold text-white">42</h3>
              <p className="text-xs text-slate-500 mt-1">Empresas usando SuperAds</p>
          </div>
      </div>

      {/* Referral Link */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Share2 size={20} className="text-indigo-400" /> Seu Link Exclusivo
          </h3>
          <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-4 flex items-center justify-between font-mono text-sm text-slate-300">
                  <span className="truncate">https://superads.ai/invite/<span className="text-white font-bold">{affiliateCode}</span></span>
              </div>
              <button 
                onClick={handleCopyLink}
                className={`px-6 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${copied ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
              >
                  {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                  {copied ? 'Copiado!' : 'Copiar Link'}
              </button>
          </div>
          <p className="text-xs text-slate-500 mt-3">
              *Você ganha R$ 150,00 por cada cliente Enterprise e 10% recorrente em todas as recargas de mídia.
          </p>
      </div>

      {/* Bulk Invite Section - WIZARD STYLE */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
              <Mail className="text-blue-400" size={20} />
              <h3 className="text-white font-bold">Disparo em Massa (Passo a Passo)</h3>
          </div>
          
          {/* Stepper Header */}
          <div className="flex items-center justify-between mb-6 px-2">
              {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${bulkStep >= s ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-400'}`}>
                          {s}
                      </div>
                      <span className={`text-xs ${bulkStep >= s ? 'text-white' : 'text-slate-500 hidden md:block'}`}>
                          {s === 1 ? 'Upload' : s === 2 ? 'Conexão' : 'Mensagem'}
                      </span>
                  </div>
              ))}
          </div>

          {/* STEP 1: UPLOAD */}
          {bulkStep === 1 && (
            <div className="animate-fade-in">
                 <p className="text-sm text-slate-400 mb-6">
                    Suba uma planilha (CSV ou Excel) com e-mails de potenciais clientes.
                </p>
                <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-indigo-500 hover:bg-slate-700/30 transition-all relative">
                    <input 
                        type="file" 
                        accept=".csv, .xlsx"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center gap-3">
                        <div className="p-4 bg-slate-700 rounded-full text-indigo-400">
                            <UploadCloud size={32} />
                        </div>
                        <h4 className="text-white font-bold">1. Arraste sua planilha ou clique aqui</h4>
                        <p className="text-xs text-slate-500">Suporta CSV e Excel (Máx 2.000 contatos)</p>
                    </div>
                </div>
            </div>
          )}

          {/* STEP 2: PROVIDER */}
          {bulkStep === 2 && bulkFile && (
              <div className="space-y-6 animate-fade-in">
                  <div className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3">
                          <FileSpreadsheet className="text-green-400" size={20} />
                          <span className="text-white text-sm font-bold">{bulkFile.name}</span>
                      </div>
                      <button onClick={resetBulkFlow} className="text-xs text-slate-400 hover:text-white">Trocar Arquivo</button>
                  </div>

                  <h4 className="text-sm font-bold text-white flex items-center gap-2"><Plug size={16}/> Escolha o Método de Disparo</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button 
                            onClick={() => { setSelectedProvider('NATIVE'); setIsConnected(false); }}
                            className={`p-4 rounded-xl border text-left transition-all ${selectedProvider === 'NATIVE' ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-800 border-slate-700 hover:border-indigo-500/50'}`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <Mail size={16} className={selectedProvider === 'NATIVE' ? 'text-white' : 'text-indigo-400'}/>
                                <span className={`font-bold text-sm ${selectedProvider === 'NATIVE' ? 'text-white' : 'text-slate-200'}`}>SuperAds Mail</span>
                            </div>
                            <p className={`text-xs ${selectedProvider === 'NATIVE' ? 'text-indigo-200' : 'text-slate-500'}`}>Envio nativo gratuito. Limite 2k/dia.</p>
                        </button>

                        <button 
                            onClick={() => { setSelectedProvider('MAILCHIMP'); setIsConnected(false); }}
                            className={`p-4 rounded-xl border text-left transition-all ${selectedProvider === 'MAILCHIMP' ? 'bg-yellow-500 border-yellow-400 text-black' : 'bg-slate-800 border-slate-700 hover:border-yellow-500/50'}`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <Server size={16} className={selectedProvider === 'MAILCHIMP' ? 'text-black' : 'text-yellow-500'}/>
                                <span className={`font-bold text-sm ${selectedProvider === 'MAILCHIMP' ? 'text-black' : 'text-slate-200'}`}>Mailchimp</span>
                            </div>
                            <p className={`text-xs ${selectedProvider === 'MAILCHIMP' ? 'text-black/70' : 'text-slate-500'}`}>Integração via API.</p>
                        </button>
                        
                        <button 
                            onClick={() => { setSelectedProvider('ACTIVE_CAMPAIGN'); setIsConnected(false); }}
                            className={`p-4 rounded-xl border text-left transition-all ${selectedProvider === 'ACTIVE_CAMPAIGN' ? 'bg-blue-600 border-blue-500' : 'bg-slate-800 border-slate-700 hover:border-blue-500/50'}`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <Zap size={16} className={selectedProvider === 'ACTIVE_CAMPAIGN' ? 'text-white' : 'text-blue-400'}/>
                                <span className={`font-bold text-sm ${selectedProvider === 'ACTIVE_CAMPAIGN' ? 'text-white' : 'text-slate-200'}`}>ActiveCampaign</span>
                            </div>
                            <p className={`text-xs ${selectedProvider === 'ACTIVE_CAMPAIGN' ? 'text-blue-200' : 'text-slate-500'}`}>Automação e CRM avançado.</p>
                        </button>

                        <button 
                            onClick={() => { setSelectedProvider('WHATSAPP'); setIsConnected(false); }}
                            className={`p-4 rounded-xl border text-left transition-all ${selectedProvider === 'WHATSAPP' ? 'bg-green-600 border-green-500' : 'bg-slate-800 border-slate-700 hover:border-green-500/50'}`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <MessageCircle size={16} className={selectedProvider === 'WHATSAPP' ? 'text-white' : 'text-green-400'}/>
                                <span className={`font-bold text-sm ${selectedProvider === 'WHATSAPP' ? 'text-white' : 'text-slate-200'}`}>WhatsApp API</span>
                            </div>
                            <p className={`text-xs ${selectedProvider === 'WHATSAPP' ? 'text-green-200' : 'text-slate-500'}`}>Twilio / Z-API. Alta taxa de abertura.</p>
                        </button>
                  </div>

                  {/* API Key Input (If not Native) */}
                  {selectedProvider !== 'NATIVE' && !isConnected && (
                    <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 mt-4 animate-fade-in">
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Chave API ({selectedProvider.replace('_', ' ')})</label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Key className="absolute left-3 top-3 text-slate-500" size={16}/>
                                <input 
                                    type="password" 
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="Cole sua API Key aqui..."
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 pl-10 text-white text-sm outline-none focus:border-indigo-500"
                                />
                            </div>
                            <button 
                                onClick={handleConnectIntegration}
                                disabled={isConnecting}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded-lg font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {isConnecting ? <Loader2 className="animate-spin" size={16} /> : <Link size={16} />}
                                {isConnecting ? 'Validar' : 'Conectar'}
                            </button>
                        </div>
                    </div>
                   )}
                   
                   <div className="flex gap-2 pt-4">
                       <button onClick={() => setBulkStep(1)} className="flex-1 bg-slate-700 text-white py-3 rounded-xl font-bold">Voltar</button>
                       <button 
                            onClick={() => setBulkStep(3)} 
                            disabled={selectedProvider !== 'NATIVE' && !isConnected}
                            className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold disabled:opacity-50"
                        >
                            Próximo: Mensagem
                        </button>
                   </div>
              </div>
          )}

          {/* STEP 3: MESSAGE CONFIG */}
          {bulkStep === 3 && (
              <div className="space-y-6 animate-fade-in">
                 <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Edit3 size={16}/> Configure a Mensagem
                    </h4>
                    <div className="flex gap-2">
                        <button onClick={() => applyTemplate('FORMAL')} className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 border border-slate-700 hover:text-white">Formal</button>
                        <button onClick={() => applyTemplate('PERSUASIVE')} className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 border border-slate-700 hover:text-white">Persuasivo</button>
                    </div>
                </div>

                {/* AI WRITER BUTTON */}
                <button 
                    onClick={handleAiWriteMessage}
                    disabled={writingEmail}
                    className="w-full bg-gradient-to-r from-pink-600/20 to-indigo-600/20 border border-pink-500/30 text-pink-300 text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-pink-600/30 transition-colors"
                >
                    {writingEmail ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {writingEmail ? (selectedProvider === 'WHATSAPP' ? 'IA Criando mensagem curta...' : 'A IA está escrevendo...') : (selectedProvider === 'WHATSAPP' ? '✨ Criar mensagem curta com IA' : '✨ Escrever e-mail completo com IA')}
                </button>
                
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Type size={10}/> {selectedProvider === 'WHATSAPP' ? 'Nome da Campanha (Interno)' : 'Assunto / Título'}</label>
                    <input 
                        value={messageSubject}
                        onChange={(e) => setMessageSubject(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none"
                        placeholder={selectedProvider === 'WHATSAPP' ? "Ex: Campanha Black Friday" : "Ex: Convite Especial para Você"}
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><MessageCircle size={10}/> Mensagem</label>
                    <textarea 
                        value={messageBody}
                        onChange={(e) => setMessageBody(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none h-40 resize-none"
                        placeholder="Escreva sua mensagem aqui..."
                    />
                    <p className="text-[10px] text-slate-500 mt-1 flex gap-2">
                        <span className="text-indigo-400 bg-indigo-900/20 px-1 rounded">{`{nome}`}</span> 
                        Variável dinâmica.
                    </p>
                </div>

                <div className="flex gap-2 pt-4">
                       <button onClick={() => setBulkStep(2)} className="flex-1 bg-slate-700 text-white py-3 rounded-xl font-bold">Voltar</button>
                       <button 
                            onClick={handleBulkSend} 
                            disabled={!messageSubject || !messageBody}
                            className="flex-[2] bg-green-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            <Mail size={18} /> Disparar Agora
                        </button>
                   </div>
              </div>
          )}

          {/* STEP 4: SENDING / DONE */}
          {bulkStep === 4 && (
              <div className="text-center py-8 animate-fade-in space-y-6">
                 {!bulkProcessing ? (
                     <>
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                            <Check size={32} className="text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Disparo Concluído!</h3>
                        <p className="text-slate-400 text-sm max-w-xs mx-auto">
                            Sua campanha foi enviada para fila de processamento via {selectedProvider}.
                        </p>
                        <button 
                            onClick={resetBulkFlow}
                            className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-xl transition-colors"
                        >
                            Novo Disparo
                        </button>
                     </>
                 ) : (
                     <div className="space-y-4">
                          <h3 className="text-white font-bold animate-pulse">Enviando mensagens...</h3>
                          <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                          <p className="text-xs text-slate-500">{uploadProgress}%</p>
                     </div>
                 )}
              </div>
          )}
      </div>

      {/* Legacy AI Marketing Tools (Kept below for social) */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 mt-6">
          <div className="flex items-center gap-2 mb-4">
              <Instagram className="text-pink-400" size={20} />
              <h3 className="text-white font-bold">Gerador de Pitch para Redes Sociais</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <input 
                    value={pitchAudience}
                    onChange={(e) => setPitchAudience(e.target.value)}
                    placeholder="Público Alvo (Ex: Donos de Pizzaria)"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mb-2"
                  />
                  <div className="flex gap-2 mb-2">
                       <button onClick={() => setPitchPlatform('INSTAGRAM')} className={`flex-1 p-2 rounded text-xs border ${pitchPlatform === 'INSTAGRAM' ? 'border-pink-500 bg-pink-900/20' : 'border-slate-700'}`}>Instagram</button>
                       <button onClick={() => setPitchPlatform('WHATSAPP')} className={`flex-1 p-2 rounded text-xs border ${pitchPlatform === 'WHATSAPP' ? 'border-green-500 bg-green-900/20' : 'border-slate-700'}`}>WhatsApp</button>
                  </div>
                  <button 
                    onClick={handleGeneratePitch}
                    disabled={generating}
                    className="w-full bg-slate-700 text-white font-bold py-2 rounded-lg"
                  >
                      {generating ? 'Gerando...' : 'Gerar Pitch Social'}
                  </button>
               </div>
               <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-sm text-slate-300 h-32 overflow-y-auto">
                   {generatedPitch || "O texto gerado aparecerá aqui..."}
               </div>
          </div>
      </div>

      {/* Transaction History */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden mt-6">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-white">Extrato Recente</h3>
              <button className="text-xs text-indigo-400 hover:text-indigo-300">Ver tudo</button>
          </div>
          <div>
              {MOCK_TRANSACTIONS.map((tx) => (
                  <div key={tx.id} className="p-4 border-b border-slate-700/50 last:border-0 flex justify-between items-center hover:bg-slate-700/30 transition-colors">
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${tx.type === 'COMMISSION' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                              {tx.type === 'COMMISSION' ? <ArrowRight size={16} className="rotate-45" /> : <ArrowRight size={16} className="-rotate-45" />}
                          </div>
                          <div>
                              <p className="text-sm font-medium text-white">{tx.description}</p>
                              <p className="text-xs text-slate-500">{tx.date}</p>
                          </div>
                      </div>
                      <span className={`font-bold ${tx.type === 'COMMISSION' ? 'text-green-400' : 'text-slate-400'}`}>
                          {tx.type === 'COMMISSION' ? '+' : ''} R$ {Math.abs(tx.amount).toFixed(2)}
                      </span>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};
