import { useCallback, useRef } from 'react';

import { callGemini, buildSystemPrompt, parseAssistantJSON } from '../gemini';
import { CHATBOT_CONFIG } from '../config';
import type { ActionDefinition, AssistantResponse, LLMProvider, RouteDefinition } from '../types';

const CHAT_REGEX = /\b(hi|hello|hey|thanks|thank you|bye|goodbye|who are you|what can you do|help)\b/i;

const stripFillers = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\b(open|go to|navigate to|show me|take me to|please|can you|i want to|apply for)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const scoreRoute = (query: string, route: RouteDefinition): number => {
  const q = stripFillers(query);
  const labelLower = route.label.toLowerCase();
  let score = 0;

  if (labelLower === q) score += 100;
  else if (labelLower.startsWith(q)) score += 50;
  else if (labelLower.includes(q)) score += 25;

  for (const kw of route.keywords) {
    if (kw === q) score += 22;
    else if (q.includes(kw) || kw.includes(q)) score += 9;
  }

  if (route.description.toLowerCase().includes(q)) score += 10;

  const qTokens = q.split(' ').filter(t => t.length > 2);
  for (const token of qTokens) {
    if (labelLower.includes(token)) score += 7;
  }

  return score;
};

const scoreAction = (query: string, action: ActionDefinition): number => {
  const q = stripFillers(query);
  const labelLower = action.label.toLowerCase();
  let score = 0;

  if (labelLower === q) score += 100;
  else if (labelLower.startsWith(q)) score += 50;
  else if (labelLower.includes(q)) score += 25;

  for (const kw of action.keywords) {
    if (kw === q) score += 30;
    else if (q.includes(kw) || kw.includes(q)) score += 14;
  }

  if (action.description.toLowerCase().includes(q)) score += 10;

  return score;
};

const scoreToConfidence = (top: number, second: number): number => {
  const margin = top - second;
  if (top >= 100 && margin >= 15) return 0.99;
  if (top >= 100) return 0.94;
  if (top >= 50 && margin >= 10) return 0.92;
  if (top >= 50) return 0.86;
  if (top >= 25 && margin >= 8) return 0.88;
  if (top >= 25) return 0.80;
  if (top >= 15) return 0.70;
  return 0.3;
};

const matchLocally = (
  transcript: string,
  actions: ActionDefinition[],
  routes: RouteDefinition[],
): AssistantResponse | null => {
  if (actions.length > 0) {
    const actionScored = actions
      .map(action => ({ action, score: scoreAction(transcript, action) }))
      .sort((a, b) => b.score - a.score);

    const topAction = actionScored[0];
    const secondActionScore = actionScored[1]?.score ?? 0;

    if (topAction && topAction.score >= 15) {
      return {
        intent: 'open_action',
        message: `Opening ${topAction.action.label}…`,
        screenName: null,
        actionId: topAction.action.actionId,
        label: topAction.action.label,
        confidence: scoreToConfidence(topAction.score, secondActionScore),
      };
    }
  }

  if (routes.length > 0) {
    const routeScored = routes
      .map(route => ({ route, score: scoreRoute(transcript, route) }))
      .sort((a, b) => b.score - a.score);

    const topRoute = routeScored[0];
    const secondRouteScore = routeScored[1]?.score ?? 0;

    if (topRoute && topRoute.score >= 10) {
      return {
        intent: 'navigate',
        message: `Opening ${topRoute.route.label}…`,
        screenName: topRoute.route.screenName,
        actionId: null,
        label: topRoute.route.label,
        confidence: scoreToConfidence(topRoute.score, secondRouteScore),
      };
    }
  }

  return null;
};

type UseAssistantResponderReturn = {
  respond: (transcript: string) => Promise<AssistantResponse>;
  abort: () => void;
};

export const useAssistantResponder = (
  apiKey: string | undefined,
  routes: RouteDefinition[] = [],
  actions: ActionDefinition[] = [],
  appName: string = 'App',
  systemPrompt?: string,
  llmProvider?: LLMProvider,
): UseAssistantResponderReturn => {
  const abortRef = useRef<AbortController | null>(null);

  const abort = useCallback((): void => {
    abortRef.current?.abort();
  }, []);

  const respond = useCallback(async (transcript: string): Promise<AssistantResponse> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (CHAT_REGEX.test(transcript)) {
      return {
        intent: 'chat',
        message: 'Hi! How can I help you today?',
        screenName: null,
        actionId: null,
        label: null,
        confidence: 1.0,
      };
    }

    const localResult = (routes.length > 0 || actions.length > 0)
      ? matchLocally(transcript, actions, routes)
      : null;

    if (localResult && localResult.confidence >= CHATBOT_CONFIG.highConfidenceThreshold) {
      return localResult;
    }

    try {
      if (llmProvider) {
        const builtPrompt = buildSystemPrompt(routes, actions, appName, systemPrompt);
        const rawText = await llmProvider(transcript, builtPrompt, controller.signal);
        return parseAssistantJSON(rawText, routes, actions);
      }

      if (!apiKey) throw new Error('No LLM provider configured');

      return await callGemini(
        transcript,
        apiKey,
        routes,
        actions,
        appName,
        systemPrompt,
        controller.signal,
      );
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          intent: 'chat',
          message: 'Cancelled.',
          screenName: null,
          actionId: null,
          label: null,
          confidence: 0,
        };
      }
      if (localResult) {
        return {
          ...localResult,
          message: `I think you want to open ${localResult.label}.`,
        };
      }
      return {
        intent: 'chat',
        message: "Sorry, couldn't process that. Try again.",
        screenName: null,
        actionId: null,
        label: null,
        confidence: 0,
      };
    }
  }, [apiKey, llmProvider, routes, actions, appName, systemPrompt]);

  return { respond, abort };
};
