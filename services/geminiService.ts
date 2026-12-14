
import { GoogleGenAI, Type } from "@google/genai";
import { CampaignObjective, SocialPost, PostAnalysis, OrganicContentIdea, CompetitorAnalysis, VoiceCommandResponse, BlogPost, YouTubeMetadata, YouTubeTrendAnalysis, RecoveryScript } from "../types";

/**
 * SuperAds IA - Core Engine v25.3.0
 * Foco: Estabilidade total para Clipadores Profissionais
 */

const SYSTEM_INSTRUCTION = `Você é o ENGINE_CORE da SuperAds IA. 
Sua função é transformar descrições simples em estratégias de marketing de alta conversão (High-ROI).
REGRAS CRÍTICAS:
1. Nunca peça desculpas ou faça introduções amigáveis. Vá direto aos dados.
2. Se o formato for JSON, retorne APENAS o objeto JSON puro.
3. Utilize a ferramenta googleSearch sempre que precisar de notícias, tendências de mercado ou dados atuais de 2024/2025.
4. Para o campo 'imagePrompt', seja extremamente descritivo para garantir realismo.`;

const getSafeApiKey = (): string => {
  try {
    return process.env.API_KEY || "";
  } catch (e) {
    return "";
  }
};

export const isApiKeyMissing = () => {
  const key = getSafeApiKey();
  return !key || key.length < 10;
};

const cleanAndParseJSON = (text: string | undefined) => {
  if (!text) return null;
  let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleanText);
  } catch (e) {
    const start = Math.max(cleanText.indexOf('{'), cleanText.indexOf('['));
    const end = Math.max(cleanText.lastIndexOf('}'), cleanText.lastIndexOf(']'));
    if (start !== -1 && end !== -1) {
      try {
        return JSON.parse(cleanText.substring(start, end + 1));
      } catch (inner) {
        return null;
      }
    }
    return null;
  }
};

const callGemini = async (prompt: any, isJson: boolean = false, useSearch: boolean = false) => {
  const apiKey = getSafeApiKey();
  if (!apiKey) throw new Error("API_KEY_MISSING");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: isJson ? "application/json" : undefined,
      tools: useSearch ? [{ googleSearch: {} }] : undefined,
      temperature: 1,
    }
  });

  return response.text;
};

// CloudBot: Busca conteúdos postados HOJE com alto potencial
export const scoutViralContent = async (niche: string): Promise<any> => {
    const today = new Date().toISOString().split('T')[0];
    const prompt = `Utilize o Google Search para encontrar os 3 vídeos ou podcasts postados hoje (${today}) sobre o nicho "${niche}" que estão com maior engajamento ou polêmica (potencial viral para cortes). 
    Retorne JSON: {
      discoveries: [
        { title, url, platform, thumbnail, whyViral, suggestedClipsCount }
      ]
    }`;
    const result = await callGemini(prompt, true, true);
    return cleanAndParseJSON(result);
};

// Clipador: Analisa link e sugere cortes (Prompt reforçado para estabilidade)
export const analyzeVideoForClips = async (videoUrl: string): Promise<any> => {
    const prompt = `FORCE_JSON_OUTPUT: Analise tecnicamente este link: "${videoUrl}". 
    Simule uma varredura de retenção e identifique 3 momentos virais.
    ESTRUTURA DE RETORNO OBRIGATÓRIA:
    { 
      "videoTitle": "Título Real do Vídeo", 
      "channelName": "Nome do Autor",
      "clips": [
        { 
          "title": "Chamada Curta e Curiosa", 
          "startTime": "00:00", 
          "endTime": "00:45", 
          "viralReason": "Explicação técnica do gatilho", 
          "caption": "Legenda pronta para Reels/TikTok com emojis", 
          "hashtags": ["tag1", "tag2", "tag3"] 
        }
      ] 
    }`;
    const result = await callGemini(prompt, true, true);
    return cleanAndParseJSON(result);
};

export const analyzeSketchAd = async (base64Image: string): Promise<any> => {
    const prompt = {
        parts: [
            { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
            { text: "Analise este rascunho. Identifique o ator e o produto. Gere um roteiro de 15 segundos de alta conversão para Reels. Retorne JSON: { actorDescription, productDescription, script: { hook, body, cta }, videoGenerationPrompt }" }
        ]
    };
    const result = await callGemini(prompt, true);
    return cleanAndParseJSON(result);
};

export const reverseEngineerViralScript = async (transcript: string, targetTheme: string): Promise<any> => {
    const prompt = `Analise a estrutura deste roteiro viral: "${transcript}". Entenda o ritmo, ganchos e retenção. Agora, crie um novo roteiro para o tema "${targetTheme}" seguindo a MESMA ESTRUTURA VENCEDORA. Retorne JSON: { originalStructureAnalysis, newScript: { hook, retentionPart, reward, cta } }`;
    const result = await callGemini(prompt, true);
    return cleanAndParseJSON(result);
};

export const generateAIImage = async (imagePrompt: string): Promise<string | null> => {
    const apiKey = getSafeApiKey();
    if (!apiKey) return null;
    try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: `High-end commercial photography, 8k resolution, professional lighting: ${imagePrompt}` }] }
        });
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
        return null;
    } catch (e) {
        return null;
    }
};

export const generateMarketNews = async (niche: string): Promise<BlogPost[]> => {
  const prompt = `Utilize o Google Search para encontrar as 3 tendências mais quentes de hoje para o nicho ${niche}. Retorne um array JSON: { title, category, date, readTime, summary, content }`;
  const result = await callGemini(prompt, true, true);
  return cleanAndParseJSON(result) || [];
};

export const getGrowthInsight = async (): Promise<string> => {
  const prompt = `Pesquise as últimas atualizações de algoritmos do Meta e Google Ads de 2024. Dê 1 insight brutal de escala em 15 palavras.`;
  return await callGemini(prompt, false, true);
};

export const generateCampaignStrategy = async (productName: string, description: string, objective: CampaignObjective): Promise<any> => {
  const prompt = `ESTRATÉGIA SNIPER: Produto "${productName}", Descrição: "${description}", Objetivo: "${objective}". Retorne JSON: { audience: { ageRange, gender, interests[], behaviors[], location }, creatives: [{ headline, body, callToAction, visualDescription, format }] }`;
  const result = await callGemini(prompt, true, false);
  return cleanAndParseJSON(result);
};

export const processVoiceCommand = async (transcript: string): Promise<VoiceCommandResponse> => {
  const prompt = `COMANDO VOZ: "${transcript}". JSON: { action: "NAVIGATE" | "CREATE_CAMPAIGN" | "UNKNOWN", reply: "Texto curto", targetView: "AppView" }`;
  const result = await callGemini(prompt, true, false);
  return cleanAndParseJSON(result) || { action: 'UNKNOWN', reply: 'Repita o comando.' };
};

export const analyzeCompetitor = async (competitorInput: string, myNiche: string): Promise<CompetitorAnalysis> => {
  const prompt = `Analise o concorrente ${competitorInput} no nicho ${myNiche} usando busca real. JSON: { suggestedAngle, weaknesses[], opportunities[] }`;
  const result = await callGemini(prompt, true, true);
  return cleanAndParseJSON(result);
};

export const analyzePostSafety = async (posts: SocialPost[]): Promise<PostAnalysis[]> => {
  const prompt = `AUDITORIA MARCA: ${JSON.stringify(posts)}. JSON Array: { postId, reason, suggestion: "EXCLUIR" | "MANTER" }`;
  const result = await callGemini(prompt, true, false);
  return cleanAndParseJSON(result) || [];
};

export const generateOrganicContent = async (niche: string): Promise<OrganicContentIdea[]> => {
  const prompt = `Pesquise o que está viralizando hoje no TikTok e Instagram para o nicho ${niche}. Retorne JSON Array: { title, caption, hashtags[], format, imagePrompt }`;
  const result = await callGemini(prompt, true, true);
  return cleanAndParseJSON(result) || [];
};

export const trainSniperAlgo = async (lead: any): Promise<string> => {
    const prompt = `Analise o sucesso do lead ${lead.name}. Retorne 1 insight técnico de 15 palavras sobre como clonar esse perfil em anúncios.`;
    return await callGemini(prompt, false, false);
};

export const generateYouTubeMetadata = async (videoDescription: string): Promise<YouTubeMetadata> => {
    const prompt = `SEO YOUTUBE: ${videoDescription}. JSON: { title, description, tags[] }`;
    const result = await callGemini(prompt, true, false);
    return cleanAndParseJSON(result);
};

export const generateRecoveryScripts = async (leads: any[], productInfo: string): Promise<RecoveryScript[]> => {
    const prompt = `Scripts de recuperação para: ${productInfo}. JSON Array: { leadName, script, strategy }`;
    const result = await callGemini(prompt, true, false);
    return cleanAndParseJSON(result) || [];
};

export const generateSocialSellingHooks = async (niche: string, product: string): Promise<string[]> => {
    const prompt = `Hooks de venda realistas para ${product}. JSON Array strings.`;
    const result = await callGemini(prompt, true, false);
    return cleanAndParseJSON(result) || [];
};

export const generateLandingPageCode = async (product: string, offer: string): Promise<string> => {
  const prompt = `Gere HTML/Tailwind para uma Landing Page de alta conversão para ${product} com a oferta ${offer}.`;
  return await callGemini(prompt, false, false);
};

export const generateAffiliatePitch = async (target: string, platform: any): Promise<string> => {
    return await callGemini(`Crie um pitch de afiliado matador para ${target} na plataforma ${platform}.`);
};
