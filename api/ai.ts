import { GoogleGenAI } from '@google/genai';
import { authenticate, backendConfigured, consumeCredits, recordGeneration, ACTION_CREDITS } from './_backend';

// Server-only Gemini gateway. GEMINI_API_KEY must exist only in the
// Vercel/server environment; it is never sent to the browser bundle.
declare const process: { env: Record<string, string | undefined> };
declare const Buffer: any;

export const config = { maxDuration: 60 };

// Model defaults verified against the official Gemini deprecations page
// (Dec 2026): gemini-2.5-flash shut down 2026-12-01 -> gemini-3.5-flash-lite;
// veo-3.1-fast-generate-preview shut down 2026-10-22 -> gemini-omni-1.2-flash.
// Env overrides still work, but a 404 (model unavailable for this project)
// falls back to the supported defaults below instead of failing the screen.
const DEFAULT_TEXT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';
const DEFAULT_VIDEO_MODEL = 'gemini-omni-1.2-flash';
const DEFAULT_LIVE_MODEL = 'gemini-4-live';

function configuredModel(value: string | undefined, fallback: string): string {
  const model = String(value || '').trim().replace(/^models\//, '');
  return model || fallback;
}

const TEXT_MODEL = configuredModel(process.env.GEMINI_TEXT_MODEL, DEFAULT_TEXT_MODEL);
const IMAGE_MODEL = configuredModel(process.env.GEMINI_IMAGE_MODEL, DEFAULT_IMAGE_MODEL);
const VIDEO_MODEL = configuredModel(process.env.GEMINI_VIDEO_MODEL, DEFAULT_VIDEO_MODEL);
const LIVE_MODEL = configuredModel(process.env.GEMINI_LIVE_MODEL, DEFAULT_LIVE_MODEL);

// Known shut-down aliases mapped to their official replacements, so a stale
// Vercel env var cannot resurrect a dead model.
const MODEL_REPLACEMENTS: Record<string, string> = {
  'gemini-2.5-flash': DEFAULT_TEXT_MODEL,
  'gemini-2.5-pro': 'gemini-3.8-flash',
  'gemini-3-pro-preview': 'gemini-3.8-flash',
  'gemini-3.5-flash': 'gemini-3.6-flash',
  'gemini-3.7-flash': 'gemini-3.8-flash',
  'veo-3.1-fast-generate-preview': DEFAULT_VIDEO_MODEL,
  'veo-3.1-generate-preview': DEFAULT_VIDEO_MODEL,
  'veo-3.1-lite-generate-preview': DEFAULT_VIDEO_MODEL,
};

function modelChain(configured: string, fallbacks: string[]): string[] {
  const first = MODEL_REPLACEMENTS[configured] || configured;
  return [...new Set([first, ...fallbacks])];
}

const MAX_BODY_CHARS = 4_000_000;
const MAX_TEXT_CHARS = 30_000;
const MAX_SYSTEM_CHARS = 8_000;
const MAX_IMAGE_BASE64_CHARS = 3_500_000;
const MAX_HISTORY_ITEMS = 40;

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const LIMITS: Record<string, { max: number; windowMs: number }> = {
  text: { max: 20, windowMs: 60_000 },
  image: { max: 5, windowMs: 60_000 },
  'video-start': { max: 2, windowMs: 10 * 60_000 },
  'video-status': { max: 40, windowMs: 60_000 },
  'video-download': { max: 5, windowMs: 60_000 },
  'live-token': { max: 5, windowMs: 60_000 },
};

function clientIp(req: any): string {
  const forwarded = req.headers?.['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return String(first || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function rateLimited(req: any, action: string, subject?: string): boolean {
  const limit = LIMITS[action];
  if (!limit) return true;
  const now = Date.now();
  const key = `${action}:${subject || clientIp(req)}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + limit.windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit.max;
}

function sameOrigin(req: any): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true; // non-browser clients still face validation + limits
  try {
    return new URL(origin).host === req.headers?.host;
  } catch {
    return false;
  }
}

function sendJson(res: any, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function fail(res: any, status: number, code: string, message: string) {
  sendJson(res, status, { error: { code, message } });
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validText(value: unknown, max = MAX_TEXT_CHARS): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function validateParts(parts: unknown): boolean {
  if (!Array.isArray(parts) || parts.length === 0 || parts.length > 8) return false;
  return parts.every((part) => {
    if (!isRecord(part)) return false;
    if (typeof part.text === 'string') return part.text.length <= MAX_TEXT_CHARS;
    if (isRecord(part.inlineData)) {
      const { data, mimeType } = part.inlineData;
      return (
        typeof data === 'string' &&
        data.length > 0 &&
        data.length <= MAX_IMAGE_BASE64_CHARS &&
        ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)
      );
    }
    return false;
  });
}

function validateContents(contents: unknown): boolean {
  if (validText(contents)) return true;
  if (isRecord(contents)) return validateParts(contents.parts);
  if (Array.isArray(contents)) {
    return (
      contents.length > 0 &&
      contents.length <= MAX_HISTORY_ITEMS &&
      contents.every(
        (item) =>
          isRecord(item) &&
          ['user', 'model'].includes(item.role) &&
          validateParts(item.parts),
      )
    );
  }
  return false;
}

function validateSchema(value: unknown, depth = 0): boolean {
  if (depth > 8) return false;
  if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) return true;
  if (Array.isArray(value)) return value.length <= 50 && value.every((v) => validateSchema(v, depth + 1));
  if (isRecord(value)) {
    const entries = Object.entries(value);
    return entries.length <= 50 && entries.every(([k, v]) => k.length <= 80 && validateSchema(v, depth + 1));
  }
  return false;
}

function upstreamStatus(error: any): number {
  const status = Number(error?.status || error?.response?.status);
  if (Number.isFinite(status) && status > 0) return status;
  // Some SDK errors carry the status only as a code/message string.
  const hint = String(error?.code || error?.statusText || error?.message || '');
  if (/\b404\b|NOT_FOUND|not found/i.test(hint)) return 404;
  if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(hint)) return 429;
  if (/\b40[13]\b|PERMISSION_DENIED|UNAUTHENTICATED/i.test(hint)) return 403;
  if (/\b400\b|INVALID_ARGUMENT/i.test(hint)) return 400;
  return 502;
}

function isModelUnavailable(error: any): boolean {
  return upstreamStatus(error) === 404;
}

// Try the configured model first; on 404 (model shut down or not enabled for
// this project/key) retry once per supported fallback. Logs carry only the
// action, model name and upstream status — never prompts or the API key.
async function withModelFallback<T>(
  action: string,
  models: string[],
  call: (model: string) => Promise<T>,
): Promise<T> {
  let lastError: any;
  for (const model of models) {
    try {
      return await call(model);
    } catch (error: any) {
      lastError = error;
      if (!isModelUnavailable(error)) throw error;
      console.error('[api/ai]', { action, model, upstreamStatus: 404, fallback: true });
    }
  }
  throw lastError;
}

function sanitizedFailure(action: string, error: any): { status: number; code: string; message: string } {
  const status = upstreamStatus(error);
  // Log only action + upstream status. Never log prompts, tokens, or the key.
  console.error('[api/ai]', { action, upstreamStatus: status });
  if (status === 429) {
    return { status: 429, code: 'AI_QUOTA', message: 'A IA atingiu o limite de uso agora. Tente novamente em alguns minutos.' };
  }
  if (status === 401 || status === 403) {
    return { status: 502, code: 'AI_ACCESS', message: 'A IA está sem acesso neste projeto. Verifique faturamento e permissões do projeto Gemini.' };
  }
  if (status === 404) {
    return { status: 502, code: 'AI_MODEL', message: 'O modelo de IA configurado não está disponível. Atualize o modelo no servidor.' };
  }
  if (status === 400) {
    return { status: 400, code: 'AI_INVALID_REQUEST', message: 'A IA não conseguiu processar esse pedido. Revise o conteúdo e tente novamente.' };
  }
  return { status: 502, code: 'AI_UNAVAILABLE', message: 'A IA está indisponível agora. Tente novamente em instantes.' };
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: any;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { status: 504 })), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return fail(res, 405, 'METHOD_NOT_ALLOWED', 'Método não permitido.');
  if (!sameOrigin(req)) return fail(res, 403, 'ORIGIN_NOT_ALLOWED', 'Origem não permitida.');
  if (!String(req.headers?.['content-type'] || '').includes('application/json')) {
    return fail(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Envie JSON.');
  }

  let body = req.body;
  if (typeof body === 'string') {
    if (body.length > MAX_BODY_CHARS) return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Pedido muito grande.');
    try { body = JSON.parse(body); } catch { return fail(res, 400, 'INVALID_JSON', 'JSON inválido.'); }
  }
  if (!isRecord(body) || JSON.stringify(body).length > MAX_BODY_CHARS) {
    return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Pedido muito grande ou inválido.');
  }

  const action = body.action;
  if (typeof action !== 'string' || !(action in LIMITS)) {
    return fail(res, 400, 'INVALID_ACTION', 'Ação de IA inválida.');
  }
  if (rateLimited(req, action)) {
    return fail(res, 429, 'RATE_LIMITED', 'Muitas solicitações de IA. Aguarde um pouco e tente novamente.');
  }

  // Backend gate: valid Supabase JWT required, per-user limit, credits
  // debited server-side before any Gemini call. No anonymous AI usage.
  if (!backendConfigured) {
    return fail(res, 503, 'BACKEND_NOT_CONFIGURED', 'Backend não configurado no servidor. Configure o Supabase para usar a IA.');
  }
  const user = await authenticate(req);
  if (!user) {
    return fail(res, 401, 'AUTH_REQUIRED', 'Faça login para usar a IA.');
  }
  if (rateLimited(req, action, `user:${user.id}`)) {
    return fail(res, 429, 'RATE_LIMITED_USER', 'Limite de solicitações da sua conta atingido. Aguarde um minuto e tente novamente.');
  }
  // Basic shape validation before debiting credits.
  if (action === 'text' && !validateContents(body.contents)) {
    return fail(res, 400, 'INVALID_CONTENTS', 'Conteúdo inválido ou muito grande.');
  }
  if ((action === 'image' || action === 'video-start') && !validText(body.prompt, 4_000)) {
    return fail(res, 400, 'INVALID_PROMPT', 'Descrição inválida.');
  }
  if ((action === 'video-status' || action === 'video-download') &&
      (typeof body.operation !== 'string' || !/^[A-Za-z0-9._/-]{1,300}$/.test(body.operation))) {
    return fail(res, 400, 'INVALID_OPERATION', 'Operação de vídeo inválida.');
  }
  const creditCost = ACTION_CREDITS[action] ?? 1;
  const credit = await consumeCredits(user, creditCost);
  if (!credit.ok) { const c = credit as { status: number; code: string; message: string }; return fail(res, c.status, c.code, c.message); }
  let generationRecorded = false;
  const recordOk = async () => {
    if (generationRecorded) return;
    generationRecorded = true;
    await recordGeneration(user, action, creditCost, 'ok');
  };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('[api/ai]', { action, code: 'AI_NOT_CONFIGURED' });
    return fail(res, 503, 'AI_NOT_CONFIGURED', 'A IA ainda não foi configurada no servidor.');
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    if (action === 'text') {
      if (!validateContents(body.contents)) return fail(res, 400, 'INVALID_CONTENTS', 'Conteúdo inválido ou muito grande.');
      if (body.systemInstruction !== undefined && !validText(body.systemInstruction, MAX_SYSTEM_CHARS)) {
        return fail(res, 400, 'INVALID_SYSTEM_INSTRUCTION', 'Instrução inválida.');
      }
      if (body.responseSchema !== undefined && !validateSchema(body.responseSchema)) {
        return fail(res, 400, 'INVALID_SCHEMA', 'Formato de resposta inválido.');
      }
      const tools: any[] = [];
      if (body.useSearch === true) tools.push({ googleSearch: {} });
      if (body.useMaps === true) tools.push({ googleMaps: {} });
      // temperature is accepted from the client for compatibility but not
      // forwarded: Gemini 3+ removed sampling parameters.
      const response: any = await withModelFallback(
        action,
        modelChain(TEXT_MODEL, [DEFAULT_TEXT_MODEL, 'gemini-3.8-flash']),
        (model) => withTimeout(ai.models.generateContent({
          model,
          contents: body.contents,
          config: {
            systemInstruction: body.systemInstruction,
            responseMimeType: body.json === true ? 'application/json' : undefined,
            responseSchema: body.responseSchema,
            tools: tools.length ? tools : undefined,
          },
        }), 55_000),
      );
      await recordOk(); return sendJson(res, 200, {
        text: response.text || '',
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
      });
    }

    if (action === 'image') {
      if (!validText(body.prompt, 4_000)) return fail(res, 400, 'INVALID_PROMPT', 'Descrição da imagem inválida.');
      const aspectRatio = ['1:1', '16:9', '9:16', '4:3', '3:4'].includes(body.aspectRatio)
        ? body.aspectRatio
        : undefined;
      const response: any = await withModelFallback(
        action,
        modelChain(IMAGE_MODEL, [DEFAULT_IMAGE_MODEL, 'gemini-2.5-flash-image']),
        (model) => withTimeout(ai.models.generateContent({
          model,
          contents: { parts: [{ text: body.prompt }] },
          config: aspectRatio ? { imageConfig: { aspectRatio } } : undefined,
        }), 55_000),
      );
      const parts = response.candidates?.[0]?.content?.parts || [];
      const image = parts.find((part: any) => part.inlineData?.data);
      if (!image) return fail(res, 502, 'AI_NO_IMAGE', 'A IA não retornou uma imagem. Tente outra descrição.');
      const mimeType = image.inlineData.mimeType || 'image/png';
      await recordOk(); return sendJson(res, 200, { dataUrl: `data:${mimeType};base64,${image.inlineData.data}` });
    }

    if (action === 'video-start') {
      if (!validText(body.prompt, 4_000)) return fail(res, 400, 'INVALID_PROMPT', 'Descrição do vídeo inválida.');
      let image: any;
      if (body.image !== undefined) {
        if (!isRecord(body.image) || !validateParts([{ inlineData: body.image }])) {
          return fail(res, 400, 'INVALID_IMAGE', 'Imagem de referência inválida ou muito grande.');
        }
        image = { imageBytes: body.image.data, mimeType: body.image.mimeType };
      }
      const operation: any = await withModelFallback(
        action,
        modelChain(VIDEO_MODEL, [DEFAULT_VIDEO_MODEL]),
        (model) => withTimeout(ai.models.generateVideos({
          model,
          prompt: body.prompt,
          image,
          config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' },
        }), 55_000),
      );
      if (!operation?.name) return fail(res, 502, 'AI_NO_OPERATION', 'A geração de vídeo não foi iniciada.');
      await recordOk(); return sendJson(res, 200, { operation: operation.name, done: Boolean(operation.done) });
    }

    if (action === 'video-status' || action === 'video-download') {
      if (typeof body.operation !== 'string' || !/^[A-Za-z0-9._/-]{1,300}$/.test(body.operation)) {
        return fail(res, 400, 'INVALID_OPERATION', 'Operação de vídeo inválida.');
      }
      const operation: any = await withTimeout(
        ai.operations.getVideosOperation({ operation: { name: body.operation } as any }),
        30_000,
      );
      if (action === 'video-status') {
        await recordOk(); return sendJson(res, 200, { done: Boolean(operation.done), failed: Boolean(operation.error) });
      }
      if (!operation.done) return fail(res, 409, 'VIDEO_NOT_READY', 'O vídeo ainda está sendo gerado.');
      const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) return fail(res, 502, 'AI_NO_VIDEO', 'O vídeo gerado não está disponível para download.');
      const download = await withTimeout(fetch(uri, { headers: { 'x-goog-api-key': apiKey } }), 55_000);
      if (!download.ok) return fail(res, 502, 'AI_VIDEO_DOWNLOAD', 'Não foi possível baixar o vídeo gerado.');
      const bytes = Buffer.from(await download.arrayBuffer());
      if (bytes.length > 60_000_000) return fail(res, 502, 'AI_VIDEO_TOO_LARGE', 'O vídeo gerado é muito grande.');
      res.statusCode = 200;
      res.setHeader('Content-Type', download.headers.get('content-type') || 'video/mp4');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      await recordOk(); return res.end(bytes);
    }

    if (action === 'live-token') {
      const now = Date.now();
      let liveModel = LIVE_MODEL;
      const token: any = await withModelFallback(
        action,
        modelChain(LIVE_MODEL, [DEFAULT_LIVE_MODEL, 'gemini-2.5-flash-native-audio-preview-12-2025']),
        (model) => {
          liveModel = model;
          return withTimeout((ai as any).authTokens.create({
            config: {
              uses: 1,
              expireTime: new Date(now + 30 * 60_000).toISOString(),
              newSessionExpireTime: new Date(now + 60_000).toISOString(),
              liveConnectConstraints: {
                model,
                config: { responseModalities: ['AUDIO'] },
              },
            },
          }), 30_000);
        },
      );
      if (!token?.name) return fail(res, 502, 'AI_NO_LIVE_TOKEN', 'Não foi possível iniciar a sessão ao vivo.');
      // Short-lived, single-use Live token only — never the server API key.
      await recordOk(); return sendJson(res, 200, { token: token.name, model: liveModel });
    }

    return fail(res, 400, 'INVALID_ACTION', 'Ação de IA inválida.');
  } catch (error: any) {
    if (!generationRecorded) { generationRecorded = true; await recordGeneration(user, action, creditCost, 'error'); }
    const failure = sanitizedFailure(action, error);
    return fail(res, failure.status, failure.code, failure.message);
  }
}
