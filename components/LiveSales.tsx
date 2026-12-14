
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { Mic, MicOff, Video, VideoOff, Play, Pause, X, Loader2, Sparkles, MessageSquare, ShieldCheck, User, Volume2 } from 'lucide-react';
import { AppView } from '../types';
import { getLiveToken } from '../services/geminiService';

// Auxiliares de Áudio exigidos pela API Live
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface LiveSalesProps {
  showNotification?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: AppView) => void;
}

export const LiveSales: React.FC<LiveSalesProps> = ({ showNotification, onNavigate }) => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcription, setTranscription] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextInRef = useRef<AudioContext | null>(null);
  const audioContextOutRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    if (audioContextInRef.current) audioContextInRef.current.close();
    if (audioContextOutRef.current) audioContextOutRef.current.close();
    
    setIsActive(false);
    setLoading(false);
    setIsSpeaking(false);
  };

  const startSession = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;

      const { token, model } = await getLiveToken();
      const ai = new GoogleGenAI({ apiKey: token, apiVersion: 'v1beta' } as any);
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextInRef.current = inputCtx;
      audioContextOutRef.current = outputCtx;

      const sessionPromise = ai.live.connect({
        model,
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setLoading(false);
            showNotification?.("Vendedor Online. Pode falar!", "success");

            // Configurar stream de microfone para a IA
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              
              const pcmBlob: Blob = {
                data: encodeBase64(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };

              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Lidar com áudio de saída da IA
            const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioBase64) {
              setIsSpeaking(true);
              const buffer = await decodeAudioData(decodeBase64(audioBase64), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              };
            }

            // Interrupção (usuário começou a falar enquanto a IA falava)
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }

            // Transcrições
            if (message.serverContent?.outputTranscription) {
                setTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            }
            if (message.serverContent?.turnComplete) {
                setTranscription('');
            }
          },
          onerror: (e) => {
            console.error("Live Error:", e);
            stopSession();
            showNotification?.("Erro na conexão Live.", "error");
          },
          onclose: () => {
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } // Voz masculina firme
          },
          systemInstruction: `Você é o "Vendedor Sniper" da SuperAds IA. 
          Sua voz deve ser confiante, energética e profissional.
          Você está em uma vídeo-chamada com um cliente em potencial.
          OBJETIVOS:
          1. Descobrir o nicho do cliente.
          2. Explicar como o SuperAds IA reduz o custo por lead.
          3. Fechar o plano Enterprise.
          REGRAS: Respostas curtas (máx 2 frases), sempre termine com uma pergunta instigante.`,
          outputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;

    } catch (e: any) {
      setLoading(false);
      showNotification?.(e?.message || "Permissões de mídia negadas.", "error");
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in max-w-5xl mx-auto h-full flex flex-col px-4">
      <header className="flex justify-between items-center mt-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter italic">VENDEDOR <span className="text-pink-500 underline underline-offset-8">LIVE</span></h1>
          <p className="text-slate-400 text-sm mt-2">Tecnologia Conversacional de Vídeo Youst-Engine.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`}></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isActive ? 'Canal de Voz Aberto' : 'Motor Standby'}</span>
        </div>
      </header>

      {!isActive ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl space-y-10 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="w-28 h-28 bg-gradient-to-tr from-pink-600 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl shadow-pink-500/20 relative z-10 animate-bounce-slow">
                <Video className="text-white" size={48} />
            </div>
            <div className="max-w-md space-y-4 relative z-10">
                <h2 className="text-3xl font-black text-white tracking-tight">Venda por Vídeo em Escala</h2>
                <p className="text-slate-400 text-base leading-relaxed">
                    Nossa IA conversa por voz e vídeo com seus leads, quebrando objeções em tempo real e fechando vendas 24h por dia.
                </p>
            </div>
            <button 
                onClick={startSession}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-6 px-16 rounded-[2rem] flex items-center gap-4 transition-all transform hover:scale-105 shadow-2xl shadow-indigo-900/40 relative z-10 text-lg uppercase tracking-widest"
            >
                {loading ? <Loader2 className="animate-spin" /> : <Play fill="currentColor" size={24} />}
                {loading ? 'Sincronizando Voz...' : 'Entrar na Chamada'}
            </button>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-scale-in">
            {/* Vendedor Stream Area */}
            <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-[3rem] overflow-hidden relative shadow-2xl group ring-1 ring-white/5">
                <div className="absolute inset-0 flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
                   <div className="text-center space-y-6">
                       <div className={`w-40 h-40 rounded-full border-8 border-slate-800 flex items-center justify-center bg-slate-900 transition-all duration-300 ${isSpeaking ? 'border-pink-500 scale-110 shadow-[0_0_50px_rgba(236,72,153,0.3)]' : ''}`}>
                          <Volume2 className={`text-slate-700 transition-colors ${isSpeaking ? 'text-pink-500' : ''}`} size={64} />
                       </div>
                       <div>
                            <p className="text-white font-black uppercase tracking-[0.3em] text-[10px] mb-2">Vendedor IA Pro</p>
                            <div className="flex justify-center gap-1">
                                {[1,2,3,4,5].map(i => (
                                    <div key={i} className={`w-1 h-4 bg-pink-500 rounded-full transition-all duration-150 ${isSpeaking ? 'animate-bounce' : 'opacity-20'}`} style={{ animationDelay: `${i * 0.1}s` }}></div>
                                ))}
                            </div>
                       </div>
                   </div>
                </div>

                {/* Legendas de IA */}
                <div className="absolute bottom-12 left-12 right-12">
                    <div className="bg-black/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 shadow-2xl">
                        <p className="text-white text-xl font-bold text-center leading-tight italic">
                            {isSpeaking ? (transcription || "Pensando na melhor oferta...") : "Estou te ouvindo... Pode perguntar!"}
                        </p>
                    </div>
                </div>

                <div className="absolute top-8 right-8">
                    <button onClick={stopSession} className="p-4 bg-red-600 text-white rounded-2xl hover:bg-red-500 shadow-2xl transition-all hover:rotate-90">
                        <X size={24} />
                    </button>
                </div>
            </div>

            {/* Sidebar Feedbacks */}
            <div className="space-y-6">
                <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-white font-bold text-sm flex items-center gap-2"><User size={18} className="text-indigo-400" /> Sua Câmera</h3>
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    </div>
                    <div className="aspect-video bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 relative">
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover grayscale opacity-40 mix-blend-screen" />
                        <div className="absolute inset-0 bg-indigo-500/10 pointer-events-none"></div>
                    </div>
                </div>

                <div className="bg-indigo-600/10 p-8 rounded-[2.5rem] border border-indigo-500/20 space-y-6 shadow-xl">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-900/40">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <p className="text-white font-black text-sm uppercase tracking-wider">Humor do Lead</p>
                            <p className="text-xs text-indigo-400 font-bold">Interessado / Curioso</p>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 tracking-widest">
                            <span>Temperatura de Venda</span>
                            <span className="text-indigo-400">Quente</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
                            <div className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" style={{ width: '85%' }}></div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-slate-900 rounded-[2.5rem] border border-slate-800 text-center">
                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-4 tracking-widest">Controles de Áudio</p>
                    <div className="flex justify-center gap-4">
                        <button className="p-4 bg-slate-800 text-slate-400 rounded-2xl hover:bg-slate-700 transition-colors">
                            <MicOff size={24} />
                        </button>
                        <button className="p-4 bg-slate-800 text-slate-400 rounded-2xl hover:bg-slate-700 transition-colors">
                            <VideoOff size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      <footer className="mt-auto bg-slate-900/80 backdrop-blur-md p-6 rounded-[2rem] border border-slate-800 flex items-center gap-5 shadow-2xl">
          <div className="p-4 bg-pink-600/20 text-pink-400 rounded-2xl shadow-inner"><Sparkles size={24} /></div>
          <div>
              <h4 className="text-white font-black text-sm uppercase tracking-tight">Onde hospedo isso?</h4>
              <p className="text-xs text-slate-500 font-medium">No **Launch Center**, habilite o "Vendedor Youst" em qualquer página de vendas criada pela nossa IA.</p>
          </div>
      </footer>
    </div>
  );
};
