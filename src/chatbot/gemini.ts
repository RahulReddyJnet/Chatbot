import type { ActionDefinition, AssistantResponse, RouteDefinition } from './types';
import { CHATBOT_CONFIG } from './config';
import { buildSystemPrompt } from './prompt';

const GEMINI_BASE = `https://generativelanguage.googleapis.com/v1beta/models/${CHATBOT_CONFIG.geminiModel}:generateContent`;

export { buildSystemPrompt };

export const parseAssistantJSON = (
  text: string,
  routes: RouteDefinition[],
  actions: ActionDefinition[],
): AssistantResponse => {
  let parsed: Partial<AssistantResponse & { screenName: string; actionId: string }>;
  try {
    parsed = JSON.parse(text) as Partial<AssistantResponse & { screenName: string; actionId: string }>;
  } catch {
    // Plain text — wrap as chat
    return {
      intent: 'chat',
      message: text.slice(0, 200) || "I'm not sure how to help with that.",
      screenName: null,
      actionId: null,
      label: null,
      confidence: 0.9,
    };
  }

  const validScreen = routes.find(r => r.screenName === parsed.screenName);
  const validAction = actions.find(a => a.actionId === parsed.actionId);

  if (parsed.intent === 'open_action' && validAction) {
    return {
      intent: 'open_action',
      message: String(parsed.message ?? `Opening ${validAction.label}…`).slice(0, 200),
      screenName: null,
      actionId: validAction.actionId,
      label: validAction.label,
      confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0)),
    };
  }

  if (parsed.intent === 'navigate' && validScreen) {
    return {
      intent: 'navigate',
      message: String(parsed.message ?? `Opening ${validScreen.label}…`).slice(0, 200),
      screenName: validScreen.screenName,
      actionId: null,
      label: validScreen.label,
      confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0)),
    };
  }

  return {
    intent: 'chat',
    message: String(parsed.message ?? "I'm not sure how to help with that.").slice(0, 200),
    screenName: null,
    actionId: null,
    label: null,
    confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0)),
  };
};

export const callGemini = async (
  transcript: string,
  apiKey: string,
  routes: RouteDefinition[],
  actions: ActionDefinition[],
  appName: string,
  systemPrompt?: string,
  signal?: AbortSignal,
): Promise<AssistantResponse> => {
  const url = `${GEMINI_BASE}?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildSystemPrompt(routes, actions, appName, systemPrompt) }],
      },
      contents: [{ role: 'user', parts: [{ text: transcript }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: 256,
      },
    }),
    signal,
  });

  if (!res.ok) throw new Error(`Gemini ${res.status}`);

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';

  return parseAssistantJSON(text, routes, actions);
};
