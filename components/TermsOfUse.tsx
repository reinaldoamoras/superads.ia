
import React from 'react';
import { ArrowLeft, ShieldCheck, Scale, FileText, AlertTriangle } from 'lucide-react';

interface TermsOfUseProps {
  onBack: () => void;
}

export const TermsOfUse: React.FC<TermsOfUseProps> = ({ onBack }) => {
  return (
    <div className="space-y-6 pb-20 animate-fade-in h-full flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        <button 
            onClick={onBack} 
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
        >
            <ArrowLeft size={20} className="text-white" />
        </button>
        <div>
            <h1 className="text-2xl font-bold text-white">Termos de Uso e Privacidade</h1>
            <p className="text-slate-400 text-sm">Última atualização: Outubro de 2023</p>
        </div>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl p-6 md:p-10 overflow-y-auto custom-scrollbar shadow-xl">
        <div className="prose prose-invert prose-sm max-w-none text-slate-300">
            
            <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-xl mb-8">
                <h3 className="text-indigo-300 font-bold flex items-center gap-2 mb-2">
                    <ShieldCheck size={18} /> Resumo Executivo
                </h3>
                <p className="text-sm">
                    A SuperAds IA é uma ferramenta facilitadora de gestão de anúncios. 
                    <strong> Nós não somos o Facebook, Google ou TikTok.</strong> 
                    Cobramos uma taxa de serviço de 5% sobre o valor investido em anúncios e 5% sobre os ganhos de monetização de vídeos no YouTube gerenciados pela plataforma.
                </p>
            </div>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">1. Aceitação dos Termos</h3>
            <p>
                Ao acessar e utilizar a plataforma SuperAds IA ("Plataforma"), você ("Usuário") concorda com estes Termos de Uso e Política de Privacidade, regidos pelas leis da República Federativa do Brasil, em especial o Marco Civil da Internet (Lei nº 12.965/14) e a Lei Geral de Proteção de Dados (Lei nº 13.709/18).
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">2. Descrição do Serviço e Intermediação</h3>
            <p>
                2.1. A SuperAds IA é um software de automação (SaaS) que utiliza Inteligência Artificial para criar, gerenciar e otimizar campanhas de publicidade online.
            </p>
            <p>
                2.2. A Plataforma atua como intermediadora técnica entre o Usuário e as redes de publicidade (Meta Ads, Google Ads, TikTok Ads). A SuperAds IA <strong>não possui controle editorial</strong> sobre as regras de aprovação de anúncios destas redes.
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">3. Pagamentos e Taxas</h3>
            <p>
                3.1. <strong>Modelo de Cobrança (Anúncios):</strong> O Usuário carrega um saldo na Plataforma. Deste saldo, o valor destinado à mídia é repassado integralmente às redes de anúncio, e uma taxa de serviço de <strong>5% (cinco por cento)</strong> é retida pela SuperAds IA.
            </p>
            <p>
                3.2. <strong>Natureza dos Créditos de Mídia:</strong> Os valores transferidos para a carteira de anúncios (Meta/Google/TikTok) são consumidos diretamente por essas empresas. Uma vez que o saldo é consumido em cliques ou impressões, <strong>não é possível realizar estorno</strong>, visto que o serviço de publicidade foi prestado pelas redes terceiras.
            </p>
            <p>
                3.3. <strong>Revenue Share (YouTube):</strong> Para criadores de conteúdo que utilizam a ferramenta de automação e publicação direta no YouTube ("YouTube Studio IA"), a SuperAds IA reterá <strong>5% (cinco por cento)</strong> da receita líquida de publicidade (AdSense) gerada pelos vídeos criados ou gerenciados através da Plataforma. Este valor é debitado automaticamente antes do repasse ao Usuário.
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">4. Limitação de Responsabilidade e Resultados</h3>
            <p>
                4.1. <strong>Sem Garantia de Lucro:</strong> A SuperAds IA utiliza as melhores práticas e algoritmos avançados para maximizar resultados. No entanto, o marketing digital envolve variáveis externas (concorrência, sazonalidade, qualidade do produto do Usuário). Portanto, <strong>não garantimos volume de vendas, leads ou retorno financeiro específico (ROI/ROAS).</strong>
            </p>
            <p>
                4.2. <strong>Bloqueios de Contas:</strong> O Usuário é o único responsável pelo conteúdo anunciado. A SuperAds IA não se responsabiliza por bloqueios, banimentos ou suspensões de contas de anúncios aplicados pelo Facebook, Google ou TikTok decorrentes de violação das políticas dessas redes (ex: produtos proibidos, promessas falsas).
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">5. Proteção de Dados (LGPD)</h3>
            <p>
                5.1. A SuperAds IA coleta e processa dados estritamente necessários para a prestação do serviço (nome, e-mail, dados de campanhas).
            </p>
            <p>
                5.2. <strong>Seus Leads:</strong> Os dados de leads (clientes potenciais) captados através da Plataforma pertencem exclusivamente ao Usuário. A SuperAds IA não comercializa, compartilha ou utiliza esses leads para outros fins que não a otimização das próprias campanhas do Usuário.
            </p>
            <p>
                5.3. O Usuário tem o direito de solicitar a exclusão de seus dados pessoais a qualquer momento através do suporte, conforme previsto no Art. 18 da LGPD.
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">6. Propriedade Intelectual e Uso Indevido</h3>
            <p>
                6.1. Todo o código-fonte, design, logotipos e algoritmos (incluindo o SniperTarget™) são propriedade exclusiva da SuperAds IA. É proibida a engenharia reversa.
            </p>
            <p>
                6.2. É vetado o uso da plataforma para promover atividades ilegais, jogos de azar não regulamentados, conteúdo adulto explícito ou fraudes. A detecção de tais atividades resultará no cancelamento imediato da conta sem reembolso.
            </p>

            <h3 className="text-white font-bold text-lg mt-6 mb-2">7. Foro</h3>
            <p>
                Fica eleito o Foro da Comarca de São Paulo/SP para dirimir quaisquer dúvidas oriundas deste Termo, com renúncia a qualquer outro, por mais privilegiado que seja.
            </p>

            <div className="mt-8 pt-6 border-t border-slate-700 flex flex-col items-center text-center">
                <FileText size={48} className="text-slate-600 mb-4" />
                <p className="text-slate-500 text-xs">
                    Ao continuar utilizando o sistema, você declara ter lido e aceito estes termos.<br/>
                    SuperAds Tecnologia LTDA - CNPJ: 00.000.000/0001-00
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
