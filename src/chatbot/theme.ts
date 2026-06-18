import { PixelRatio } from 'react-native';

export type ChatBotColors = {
  primary: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  backgroundLight: string;
  borderLight: string;
};

export type ChatBotFonts = {
  regular?: string;
  semiBold?: string;
  bold?: string;
};

export const DEFAULT_COLORS: ChatBotColors = {
  primary: '#4C4AF0',
  surface: '#FFFFFF',
  textPrimary: '#1A1A2E',
  textSecondary: '#8B8FA8',
  backgroundLight: '#F5F6FA',
  borderLight: '#E8E9F0',
};

export const DEFAULT_FONTS: ChatBotFonts = {};

export const RV = (n: number): number => PixelRatio.roundToNearestPixel(n);

export const resolveColors = (overrides?: Partial<ChatBotColors>): ChatBotColors => ({
  ...DEFAULT_COLORS,
  ...overrides,
});

export const resolveFonts = (overrides?: Partial<ChatBotFonts>): ChatBotFonts => ({
  ...DEFAULT_FONTS,
  ...overrides,
});
