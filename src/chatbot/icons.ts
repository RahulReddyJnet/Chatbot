/**
 * Inline icon data in @hugeicons/react-native's IconSvgElement format.
 * Stroke-Rounded style, 24×24 viewBox.
 * Use with: <HugeiconsIcon icon={XIcon} size={n} color={c} strokeWidth={1.5} />
 */
import type { IconSvgElement } from '@hugeicons/react-native';

const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Headphone/agent icon */
export const CustomerServiceIcon: IconSvgElement = [
  ['path', { ...S, d: 'M3 18V12C3 7.029 7.029 3 12 3S21 7.029 21 12V18' }],
  ['path', { ...S, d: 'M21 18C21 19.105 20.105 20 19 20H18C16.895 20 16 19.105 16 18V16C16 14.895 16.895 14 18 14H21V18Z' }],
  ['path', { ...S, d: 'M3 18C3 19.105 3.895 20 5 20H6C7.105 20 8 19.105 8 18V16C8 14.895 7.105 14 6 14H3V18Z' }],
];

/** X / close icon */
export const CancelIcon: IconSvgElement = [
  ['path', { ...S, d: 'M18 6L6 18' }],
  ['path', { ...S, d: 'M6 6L18 18' }],
];

/** Paper-plane send icon */
export const SendIcon: IconSvgElement = [
  ['path', { ...S, d: 'M22 2L11 13' }],
  ['path', { ...S, d: 'M22 2L15 22L11 13L2 9L22 2Z' }],
];

/** Microphone icon */
export const MicIcon: IconSvgElement = [
  ['path', { ...S, d: 'M12 2C10.343 2 9 3.343 9 5V12C9 13.657 10.343 15 12 15S15 13.657 15 12V5C15 3.343 13.657 2 12 2Z' }],
  ['path', { ...S, d: 'M19 10V12C19 15.866 15.866 19 12 19S5 15.866 5 12V10' }],
  ['path', { ...S, d: 'M12 19V22' }],
  ['path', { ...S, d: 'M8 22H16' }],
];

/** Microphone-off icon */
export const MicOffIcon: IconSvgElement = [
  ['path', { ...S, d: 'M2 2L22 22' }],
  ['path', { ...S, d: 'M9 9V12C9 13.657 10.343 15 12 15C12.351 15 12.687 14.949 13.006 14.852' }],
  ['path', { ...S, d: 'M15 9.5V5C15 3.343 13.657 2 12 2C10.558 2 9.337 2.957 8.934 4.283' }],
  ['path', { ...S, d: 'M17 16.472C15.644 18.068 13.933 19 12 19C8.134 19 5 15.866 5 12V10M19 10V12C19 13.4 18.677 14.724 18.103 15.891' }],
  ['path', { ...S, d: 'M12 19V22' }],
  ['path', { ...S, d: 'M8 22H16' }],
];
