
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const TIMEOUT_MS = 25000;

export class AIError extends Error {
    constructor(message, { status = 500, code = 'AI_ERROR' } = {}) {
        super(message);
        this.name = 'AIError';
        this.status = status;
        this.code = code;
    }
}

export const generateText = async ({ system, prompt, history = [], apiKey: keyOverride = null, temperature = 0.7, maxTokens = 1024, responseSchema = null, timeoutMs = TIMEOUT_MS } = {}) => {
    const apiKey = keyOverride || process.env.GEMINI_API_KEY;

    if (!apiKey) throw new AIError('AI is not configured', {
        status: 503,
        code: 'AI_NOT_CONFIGURED'
    });

    if (!prompt || !String(prompt).trim()) throw new AIError('Prompt is empty', {
        status: 400,
        code: 'AI_BAD_INPUT'
    });

    const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

    const body = {
        contents: [
            ...history.map((m) => ({ role: m.role, parts: [{ text: String(m.text) }] })),
            { role: 'user', parts: [{ text: String(prompt) }] },
        ],
        generationConfig: { temperature, maxOutputTokens: maxTokens },
    };
    if (system) body.systemInstruction = { parts: [{ text: String(system) }] };

    if (responseSchema) {
        body.generationConfig.responseMimeType = 'application/json';
        body.generationConfig.responseSchema = responseSchema;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let res;
    try {
        res = await fetch(`${GEMINI_BASE}/${model}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify(body),
            signal: controller.signal,
        });
    } catch (err) {
        if (err.name === 'AbortError') throw new AIError('AI took too long to respond', { status: 504, code: 'AI_TIMEOUT' });
        throw new AIError('Could not reach AI service', { status: 502, code: 'AI_NETWORK' });
    } finally {
        clearTimeout(timer);
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        console.error(`[ai] gemini ${res.status}:`, data?.error?.message || data);
        if (res.status === 429) throw new AIError('AI limit reached, try again in a minute', { status: 429, code: 'AI_RATE_LIMIT' });
        if (res.status === 503) throw new AIError('AI is busy right now, please try again in a moment', { status: 503, code: 'AI_BUSY' });   // NAYA (v12)
        if (res.status === 400 || res.status === 404) throw new AIError('AI request was rejected', { status: 502, code: 'AI_BAD_REQUEST' });
        if (res.status === 401 || res.status === 403) throw new AIError('AI is not configured', { status: 503, code: 'AI_AUTH' });
        throw new AIError('AI service error', { status: 502, code: 'AI_UPSTREAM' });
    }

    if (data?.promptFeedback?.blockReason) {
        throw new AIError('AI declined this request', { status: 422, code: 'AI_BLOCKED' });
    }

    const candidate = data?.candidates?.[0];
    const text = (candidate?.content?.parts || []).map((p) => p.text || '').join('').trim();

    if (!text) {
        const reason = candidate?.finishReason || 'UNKNOWN';
        console.error('[ai] empty response, finishReason:', reason);
        if (reason === 'SAFETY') throw new AIError('AI declined this request', { status: 422, code: 'AI_BLOCKED' });
        throw new AIError('AI returned an empty response', { status: 502, code: 'AI_EMPTY' });
    }

    const u = data?.usageMetadata || {};
    return {
        text,
        model,
        truncated: candidate?.finishReason === 'MAX_TOKENS',
        usage: { input: u.promptTokenCount || 0, output: u.candidatesTokenCount || 0, total: u.totalTokenCount || 0 },
    };
};

const RETRYABLE = ['AI_BUSY', 'AI_NETWORK'];

const retryIfBusy = async (fn) => {
    try {
        return await fn();
    } catch (err) {
        if (!RETRYABLE.includes(err.code)) throw err;
        await new Promise((r) => setTimeout(r, err.code === 'AI_NETWORK' ? 1000 : 1500));
        return fn();
    }
};

export const generateJSON = async (options = {}) => {
    const out = await retryIfBusy(() => generateText({ temperature: 0.2, ...options }));
    if (out.truncated) {
        throw new AIError('AI response was incomplete, please try again', { status: 502, code: 'AI_TRUNCATED' });
    }
    let data;
    try {
        data = JSON.parse(out.text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    } catch {
        console.error('[ai] invalid JSON:', out.text.slice(0, 300));
        throw new AIError('AI returned invalid data, please try again', { status: 502, code: 'AI_BAD_JSON' });
    }
    return { ...out, data };
};