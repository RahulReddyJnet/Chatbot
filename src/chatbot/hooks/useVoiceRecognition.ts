import { useState, useEffect, useCallback, useRef } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

export type VoiceRecognitionState = 'idle' | 'listening' | 'stopping' | 'error';

type UseVoiceRecognitionReturn = {
  recognitionState: VoiceRecognitionState;
  partialTranscript: string;
  isInstalled: boolean;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
};

type VoiceModule = {
  isAvailable: () => Promise<number>;
  start: (locale: string) => Promise<void>;
  stop: () => Promise<void>;
  destroy: () => Promise<void>;
  onSpeechStart: (() => void) | null;
  onSpeechEnd: (() => void) | null;
  onSpeechResults: ((e: { value?: string[] }) => void) | null;
  onSpeechPartialResults: ((e: { value?: string[] }) => void) | null;
  onSpeechError: ((e: { error?: { message?: string } }) => void) | null;
};

let voiceModule: VoiceModule | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any
  voiceModule = (require('@react-native-voice/voice') as any).default as VoiceModule;
} catch {
  // not installed — mic button hidden
}

const NOOP = async (): Promise<void> => {};

const requestAudioPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;
  try {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: 'Microphone Permission',
        message: 'This app needs microphone access for voice input.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
};

export const useVoiceRecognition = (
  onResult: (transcript: string) => void,
  onError: (error: string) => void,
): UseVoiceRecognitionReturn => {
  const [recognitionState, setRecognitionState] = useState<VoiceRecognitionState>('idle');
  const [partialTranscript, setPartialTranscript] = useState('');
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  useEffect(() => { onResultRef.current = onResult; }, [onResult]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);

  useEffect(() => {
    const v = voiceModule;
    if (!v) return;

    v.onSpeechStart = () => setRecognitionState('listening');

    v.onSpeechEnd = () => {
      setPartialTranscript('');
      setRecognitionState('idle');
    };

    v.onSpeechPartialResults = (e: { value?: string[] }) => {
      setPartialTranscript(e.value?.[0] ?? '');
    };

    v.onSpeechResults = (e: { value?: string[] }) => {
      const transcript = e.value?.[0] ?? '';
      setPartialTranscript('');
      setRecognitionState('idle');
      if (transcript) onResultRef.current(transcript);
    };

    v.onSpeechError = (e: { error?: { message?: string } }) => {
      setPartialTranscript('');
      setRecognitionState('error');
      onErrorRef.current(e.error?.message ?? 'Voice recognition error');
      setTimeout(() => setRecognitionState('idle'), 1500);
    };

    return () => {
      void v.destroy();
    };
  }, []);

  const startListening = useCallback(async (): Promise<void> => {
    const v = voiceModule;
    if (!v) return;
    const granted = await requestAudioPermission();
    if (!granted) {
      onErrorRef.current('Microphone permission denied');
      return;
    }
    try {
      setRecognitionState('listening');
      setPartialTranscript('');
      await v.start('en-US');
    } catch {
      setRecognitionState('error');
      onErrorRef.current('Failed to start voice recognition');
      setTimeout(() => setRecognitionState('idle'), 1500);
    }
  }, []);

  const stopListening = useCallback(async (): Promise<void> => {
    const v = voiceModule;
    if (!v) return;
    try {
      setRecognitionState('stopping');
      await v.stop();
    } catch {
      setRecognitionState('idle');
    }
  }, []);

  if (!voiceModule) {
    return {
      recognitionState: 'idle',
      partialTranscript: '',
      isInstalled: false,
      startListening: NOOP,
      stopListening: NOOP,
    };
  }

  return { recognitionState, partialTranscript, isInstalled: true, startListening, stopListening };
};
