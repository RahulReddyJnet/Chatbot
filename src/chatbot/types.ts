export type ChatBotState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
};

/** Generic string action ID — define your own (e.g. 'book-appointment', 'open-cart') */
export type ChatBotActionId = string;

export type AssistantIntent = 'navigate' | 'open_action' | 'chat';

export type AssistantResponse = {
  intent: AssistantIntent;
  message: string;
  screenName: string | null;
  actionId: ChatBotActionId | null;
  label: string | null;
  confidence: number;
};

export type RouteDefinition = {
  screenName: string;
  label: string;
  description: string;
  keywords: string[];
};

export type ActionDefinition = {
  actionId: ChatBotActionId;
  label: string;
  description: string;
  keywords: string[];
};

/**
 * Custom LLM provider — use instead of geminiApiKey for on-device or custom inference.
 * Receives the user message and the built system prompt.
 * Returns raw completion text (JSON matching AssistantResponse, or plain string fallback).
 */
export type LLMProvider = (
  userMessage: string,
  systemPrompt: string,
  signal?: AbortSignal,
) => Promise<string>;
