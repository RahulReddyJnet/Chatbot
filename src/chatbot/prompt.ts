import type { ActionDefinition, RouteDefinition } from './types';

export const buildSystemPrompt = (
  routes: RouteDefinition[],
  actions: ActionDefinition[],
  appName: string,
  customPrompt?: string,
): string => {
  if (customPrompt) return customPrompt;

  const hasNav = routes.length > 0;
  const hasActions = actions.length > 0;

  if (!hasNav && !hasActions) {
    return `You are a helpful, friendly assistant embedded in the ${appName} mobile app.
Answer user questions clearly and helpfully. Keep responses concise (under 160 characters).

Return JSON only (no markdown):
{"intent":"chat","screenName":null,"actionId":null,"label":null,"message":"<response>","confidence":1.0}`;
  }

  const routeCatalog = hasNav
    ? routes
        .map(r => `- ${r.screenName}: "${r.label}" — ${r.description} (keywords: ${r.keywords.join(', ')})`)
        .join('\n')
    : '';

  const actionCatalog = hasActions
    ? actions
        .map(a => `- ${a.actionId}: "${a.label}" — ${a.description} (keywords: ${a.keywords.join(', ')})`)
        .join('\n')
    : '';

  return `You are a helpful assistant for the ${appName} mobile app.

${hasNav ? `Available screens:\n${routeCatalog}\n` : ''}${hasActions ? `Available actions (opens forms/modals):\n${actionCatalog}\n` : ''}
Rules:
1. Navigate to a screen → intent "navigate", pick exact screenName, actionId null.
2. Trigger an action → intent "open_action", pick exact actionId, screenName null.
3. General questions → intent "chat", screenName and actionId null.
4. Keep message under 160 characters.
5. Never invent a screenName or actionId not listed above.

Return JSON only (no markdown, no code fences):
{"intent":"navigate|open_action|chat","screenName":"<exact screenName or null>","actionId":"<exact actionId or null>","label":"<label or null>","message":"<response>","confidence":<0.0-1.0>}`;
};
