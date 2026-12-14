// Browser-side client for the server-only /api/ai gateway.
// No Gemini key, model key, or direct Gemini call exists in the client.
import { getAccessToken } from './supabase';

export class AiError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 502, code = 'AI_UNAVAILABLE') {
    super(message);
    this.name = 'AiError';
    this.status = status;
    this.code = code;
  }
}

async function postAi(action: string, payload: Record<string, unknown>): Promise<any> {
  const token = await getAccessToken();
  if (!token) {
    throw new AiError('Faça login para usar a IA.', 401, 'AUTH_REQUIRED');
  }
  let response: Response;
  try {
    response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action, ...payload }),
    });
  } catch {
    throw new AiError('Não foi possível conectar ao serviço de IA. Verifique sua conexão e tente novamente.', 0, 'AI_NETWORK');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AiError(
      data?.error?.message || 'A IA está indisponível agora. Tente novamente em instantes.',
      response.status,
      data?.error?.code || 'AI_UNAVAILABLE',
    );
  }
  return data;
}

export interface AiTextOptions {
  systemInstruction?: string;
  json?: boolean;
  useSearch?: boolean;
  useMaps?: boolean;
  temperature?: number;
  responseSchema?: unknown;
}

export async function generateAiText(
  contents: unknown,
  options: AiTextOptions = {},
): Promise<{ text: string; sources: any[] }> {
  const data = await postAi('text', { contents, ...options });
  return { text: data.text || '', sources: data.sources || [] };
}

export async function generateAiImage(prompt: string, aspectRatio?: string): Promise<string> {
  const data = await postAi('image', { prompt, aspectRatio });
  if (!data.dataUrl) throw new AiError('A IA não retornou uma imagem. Tente outra descrição.');
  return data.dataUrl;
}

export async function generateAiVideoUrl(
  prompt: string,
  image?: { data: string; mimeType: string },
  onProgress?: () => void,
): Promise<string> {
  const started = await postAi('video-start', { prompt, image });
  const operation = started.operation;
  const deadline = Date.now() + 10 * 60_000;
  while (Date.now() < deadline) {
    const status = await postAi('video-status', { operation });
    if (status.failed) throw new AiError('A geração do vídeo falhou ou foi bloqueada.');
    if (status.done) break;
    onProgress?.();
    await new Promise((resolve) => setTimeout(resolve, 10_000));
    if (Date.now() >= deadline) throw new AiError('Tempo limite de geração do vídeo excedido.', 504, 'AI_TIMEOUT');
  }
  let response: Response;
  try {
    response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await getAccessToken()}` },
      body: JSON.stringify({ action: 'video-download', operation }),
    });
  } catch {
    throw new AiError('Não foi possível baixar o vídeo gerado.', 0, 'AI_NETWORK');
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new AiError(data?.error?.message || 'Não foi possível baixar o vídeo gerado.', response.status, data?.error?.code);
  }
  return URL.createObjectURL(await response.blob());
}

export async function getAiLiveToken(): Promise<{ token: string; model: string }> {
  return postAi('live-token', {});
}
