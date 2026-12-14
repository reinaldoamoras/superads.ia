
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, X } from 'lucide-react';
import { processVoiceCommand } from '../services/geminiService';
import { AppView } from '../types';

interface VoiceAssistantProps {
  onNavigate: (view: AppView) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onNavigate }) => {
  const [isListening, setIsListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        handleCommand(text);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
        setIsSupported(false);
    }
  }, []);

  const toggleListen = () => {
    if (!isSupported) {
        alert("Desculpe, o reconhecimento de voz não é suportado neste navegador. Tente usar o Google Chrome.");
        return;
    }

    if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
    } else {
        setShowDialog(true);
        setReply('');
        setTranscript('Ouvindo...');
        recognitionRef.current.start();
        setIsListening(true);
    }
  };

  const handleCommand = async (text: string) => {
      setProcessing(true);
      const result = await processVoiceCommand(text);
      setProcessing(false);
      setReply(result.reply);

      // Text to speech reply
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(result.reply);
        utterance.lang = 'pt-BR';
        window.speechSynthesis.speak(utterance);
      }

      if (result.action === 'NAVIGATE' && result.targetView) {
          setTimeout(() => {
              onNavigate(result.targetView!);
              setShowDialog(false);
          }, 2000);
      }
      
      if (result.action === 'CREATE_CAMPAIGN') {
          setTimeout(() => {
              onNavigate(AppView.CREATE_CAMPAIGN);
              setShowDialog(false);
          }, 2000);
      }
  };

  if (!isSupported) return null;

  return (
    <>
        {/* Floating Button */}
        <button 
            onClick={toggleListen}
            className={`fixed bottom-24 right-4 w-14 h-14 rounded-full shadow-2xl z-50 flex items-center justify-center transition-all duration-300 border-4 ${
                isListening 
                ? 'bg-red-500 border-red-300 animate-pulse' 
                : 'bg-indigo-600 border-indigo-500 hover:scale-110'
            }`}
        >
            {isListening ? <MicOff size={24} className="text-white" /> : <Mic size={24} className="text-white" />}
        </button>

        {/* Dialog Overlay */}
        {showDialog && (
            <div className="fixed inset-x-4 bottom-40 z-50 bg-slate-900/95 backdrop-blur-lg border border-indigo-500/30 rounded-2xl p-6 shadow-2xl animate-fade-in-up">
                <div className="flex justify-between items-start mb-4">
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                        <span className="text-xs font-bold text-indigo-300 uppercase">S.A.R.A Assistente</span>
                     </div>
                     <button onClick={() => setShowDialog(false)}><X size={16} className="text-slate-500" /></button>
                </div>
                
                <div className="text-center space-y-4">
                    {processing ? (
                        <div className="flex justify-center py-2">
                            <Loader2 className="animate-spin text-indigo-400" size={32} />
                        </div>
                    ) : (
                        <p className="text-lg font-medium text-white">"{transcript}"</p>
                    )}
                    
                    {reply && (
                        <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                             <p className="text-indigo-300 text-sm">{reply}</p>
                        </div>
                    )}
                </div>
            </div>
        )}
    </>
  );
};
