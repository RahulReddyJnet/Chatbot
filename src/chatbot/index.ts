export { default } from './ChatBot';
export { default as ChatBot } from './ChatBot';
export type { ChatBotProps } from './ChatBot';

export type { ChatBotColors, ChatBotFonts } from './theme';
export { DEFAULT_COLORS, DEFAULT_FONTS, RV, resolveColors, resolveFonts } from './theme';

export type {
  ChatBotState,
  ChatRole,
  ChatMessage,
  ChatBotActionId,
  AssistantIntent,
  AssistantResponse,
  RouteDefinition,
  ActionDefinition,
  LLMProvider,
} from './types';

export { ROUTE_CATALOG } from './routes';
export { ACTION_CATALOG } from './actions';
export { CHATBOT_CONFIG } from './config';
