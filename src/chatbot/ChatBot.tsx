import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  CustomerServiceIcon,
  CancelIcon,
  SendIcon,
  MicIcon,
} from './icons';

import {
  RV,
  resolveColors,
  resolveFonts,
} from './theme';
import type { ChatBotColors, ChatBotFonts } from './theme';
import ChatBubble from './components/ChatBubble';
import { useVoiceRecognition } from './hooks/useVoiceRecognition';
import { useAssistantResponder } from './hooks/useAssistantResponder';
import { CHATBOT_CONFIG } from './config';
import type { ActionDefinition, ChatBotActionId, ChatBotState, ChatMessage, LLMProvider, RouteDefinition } from './types';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const makeWelcome = (msg: string): ChatMessage => ({
  id: 'welcome',
  role: 'assistant',
  content: msg,
  timestamp: Date.now(),
});

export type ChatBotProps = Readonly<{
  /** Gemini API key — required unless llmProvider is set */
  geminiApiKey?: string;
  /** Custom LLM provider — use instead of geminiApiKey for on-device inference */
  llmProvider?: LLMProvider;
  /** App name used in the default system prompt */
  appName?: string;
  /** Fully custom system prompt — overrides the auto-generated one */
  systemPrompt?: string;
  /** Called when AI resolves an action (e.g. open a form/modal) */
  onAction?: (actionId: ChatBotActionId) => void;
  /** Called when AI resolves a navigation intent — use your own navigator */
  onNavigate?: (screenName: string) => void;
  /** Fired when the chat sheet opens */
  onOpen?: () => void;
  /** Fired when the chat sheet closes */
  onClose?: () => void;
  /** Screen catalog for navigation intents (default: empty — pure chat) */
  routes?: RouteDefinition[];
  /** Action catalog for action intents (default: empty — pure chat) */
  actions?: ActionDefinition[];
  /** Theme color overrides */
  colors?: Partial<ChatBotColors>;
  /** Font family overrides (optional — falls back to system font) */
  fonts?: Partial<ChatBotFonts>;
  /** Header title shown in the bottom sheet */
  title?: string;
  /** Opening message shown when the sheet opens */
  welcomeMessage?: string;
  /** FAB position: bottom-right (default) or bottom-left */
  fabPosition?: 'bottom-right' | 'bottom-left';
  /** FAB bottom offset from screen edge (default: 20) */
  fabBottom?: number;
  /** Placeholder text for the input field */
  placeholder?: string;
  /** Sheet height as fraction of screen height (0.5–0.95, default: 0.80) */
  sheetHeightFraction?: number;
}>;

const ChatBot = memo(({
  geminiApiKey,
  llmProvider,
  appName = 'App',
  systemPrompt,
  onAction,
  onNavigate,
  onOpen,
  onClose,
  routes,
  actions,
  colors: colorsProp,
  fonts: fontsProp,
  title = 'Assistant',
  welcomeMessage = 'Hi! How can I help you today?',
  fabPosition = 'bottom-right',
  fabBottom = 20,
  placeholder = 'Type a message…',
  sheetHeightFraction = 0.80,
}: ChatBotProps): React.ReactElement => {
  const insets = useSafeAreaInsets();
  const colors = useMemo(() => resolveColors(colorsProp), [colorsProp]);
  const fonts = useMemo(() => resolveFonts(fontsProp), [fontsProp]);
  const sheetHeight = useMemo(
    () => SCREEN_HEIGHT * Math.min(0.95, Math.max(0.5, sheetHeightFraction)),
    [sheetHeightFraction],
  );

  const [isOpen, setIsOpen] = useState(false);
  const [botState, setBotState] = useState<ChatBotState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeWelcome(welcomeMessage)]);
  const [inputText, setInputText] = useState('');

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panY = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const inputRef = useRef<TextInput>(null);
  const closeSheetRef = useRef<() => void>(() => {});

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        gs.dy > 8 && Math.abs(gs.dy) > Math.abs(gs.dx),
      onPanResponderMove: (_, gs) => {
        if (gs.dy > 0) panY.setValue(gs.dy);
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dy > 100 || gs.vy > 0.5) {
          panY.setValue(0);
          closeSheetRef.current();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 20,
            stiffness: 200,
          }).start();
        }
      },
    })
  ).current;

  const { respond, abort } = useAssistantResponder(
    geminiApiKey,
    routes,
    actions,
    appName,
    systemPrompt,
    llmProvider,
  );

  const s = useMemo(
    () => createStyles(colors, fonts, insets.bottom, fabBottom, fabPosition, sheetHeight),
    [colors, fonts, insets.bottom, fabBottom, fabPosition, sheetHeight],
  );

  const pushMessage = useCallback((role: ChatMessage['role'], content: string): string => {
    const id = generateId();
    setMessages(prev => [...prev, { id, role, content, timestamp: Date.now() }]);
    return id;
  }, []);

  const replaceMessage = useCallback((id: string, content: string): void => {
    setMessages(prev => prev.map(m => (m.id === id ? { ...m, content } : m)));
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, []);

  const openSheet = useCallback(() => {
    setMessages([makeWelcome(welcomeMessage)]);
    setBotState('idle');
    setInputText('');
    panY.setValue(0);
    setIsOpen(true);
    onOpen?.();
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      damping: 22,
      stiffness: 190,
    }).start(() => setTimeout(() => inputRef.current?.focus(), 180));
  }, [slideAnim, panY, welcomeMessage, onOpen]);

  const closeSheet = useCallback(() => {
    abort();
    panY.setValue(0);
    Animated.timing(slideAnim, {
      toValue: sheetHeight,
      duration: 240,
      useNativeDriver: true,
    }).start(() => {
      setIsOpen(false);
      onClose?.();
    });
  }, [slideAnim, panY, abort, sheetHeight, onClose]);

  useEffect(() => {
    closeSheetRef.current = closeSheet;
  }, [closeSheet]);

  const processInput = useCallback(async (text: string): Promise<void> => {
    const trimmed = text.trim();
    if (!trimmed) return;

    pushMessage('user', trimmed);
    setInputText('');
    scrollToBottom();

    setBotState('thinking');
    const placeholderId = pushMessage('assistant', '');
    scrollToBottom();

    try {
      const response = await respond(trimmed);
      replaceMessage(placeholderId, response.message);
      scrollToBottom();
      setBotState('speaking');

      if (
        response.intent === 'open_action' &&
        response.actionId !== null &&
        response.confidence >= CHATBOT_CONFIG.confidenceThreshold
      ) {
        setTimeout(() => {
          closeSheet();
          setTimeout(() => onAction?.(response.actionId!), 280);
          setBotState('idle');
        }, 900);
      } else if (
        response.intent === 'navigate' &&
        response.screenName !== null &&
        response.confidence >= CHATBOT_CONFIG.confidenceThreshold
      ) {
        setTimeout(() => {
          closeSheet();
          setTimeout(() => onNavigate?.(response.screenName!), 280);
        }, 900);
      } else {
        setTimeout(() => setBotState('idle'), 600);
      }
    } catch {
      replaceMessage(placeholderId, 'Sorry, something went wrong. Please try again.');
      setBotState('error');
      setTimeout(() => setBotState('idle'), 2000);
    }
  }, [pushMessage, replaceMessage, respond, scrollToBottom, closeSheet, onAction, onNavigate]);

  const handleSend = useCallback(() => {
    void processInput(inputText);
  }, [inputText, processInput]);

  const handleVoiceResult = useCallback((transcript: string) => {
    void processInput(transcript);
  }, [processInput]);

  const handleVoiceError = useCallback((msg: string) => {
    setErrorMsg(msg);
    setBotState('error');
    setTimeout(() => { setBotState('idle'); setErrorMsg(null); }, 2500);
  }, []);

  const { recognitionState, partialTranscript, isInstalled: voiceInstalled, startListening, stopListening } = useVoiceRecognition(
    handleVoiceResult,
    handleVoiceError,
  );

  useEffect(() => {
    if (recognitionState === 'listening') {
      setBotState('listening');
    } else if (botState === 'listening' && recognitionState === 'idle') {
      setBotState('idle');
    }
  }, [recognitionState, botState]);

  const handleMicPress = useCallback(async () => {
    if (recognitionState === 'listening') {
      await stopListening();
    } else if (botState === 'idle') {
      await startListening();
    }
  }, [recognitionState, botState, startListening, stopListening]);

  const isProcessing = botState === 'thinking' || botState === 'speaking';
  const isMicActive = recognitionState === 'listening';
  const micEnabled = voiceInstalled && !isProcessing;

  const statusDot = botState === 'error' ? '#EF4444' : botState === 'idle' ? colors.primary : '#22C55E';
  const statusLabel =
    botState === 'listening' ? 'Listening…'
    : botState === 'thinking' ? 'Thinking…'
    : botState === 'speaking' ? 'Responding…'
    : botState === 'error' ? (errorMsg ?? 'Error')
    : 'Online';

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => (
      <ChatBubble message={item} colors={colors} fonts={fonts} />
    ),
    [colors, fonts],
  );

  return (
    <>
      {/* Floating Action Button */}
      <Pressable style={s.fab} onPress={openSheet}>
        <View style={s.fabInner}>
          <View style={s.fabShine} pointerEvents="none" />
          <HugeiconsIcon icon={CustomerServiceIcon} size={RV(24)} color="#fff" strokeWidth={1.5} />
        </View>
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeSheet}
      >
        <View style={s.modalRoot}>
          <Pressable style={s.backdrop} onPress={closeSheet} />

          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Animated.View style={[s.sheet, { transform: [{ translateY: Animated.add(slideAnim, panY) }] }]}>
              {/* Drag handle */}
              <View style={s.handle} {...panResponder.panHandlers} />

              {/* Header */}
              <View style={s.header}>
                <View style={s.headerLeft}>
                  <View style={s.headerAvatar}>
                    <HugeiconsIcon
                      icon={CustomerServiceIcon}
                      size={RV(18)}
                      color={colors.primary}
                      strokeWidth={1.5}
                    />
                  </View>
                  <View>
                    <Text style={s.headerTitle}>{title}</Text>
                    <View style={s.statusRow}>
                      <View style={[s.statusDot, { backgroundColor: statusDot }]} />
                      <Text style={s.headerSubtitle}>{statusLabel}</Text>
                    </View>
                  </View>
                </View>
                <Pressable
                  onPress={closeSheet}
                  hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                >
                  <HugeiconsIcon icon={CancelIcon} size={RV(20)} color={colors.textSecondary} strokeWidth={1.5} />
                </Pressable>
              </View>

              {/* Messages */}
              <FlatList
                ref={listRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={renderMessage}
                contentContainerStyle={s.messageList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                onContentSizeChange={scrollToBottom}
              />

              {/* Input row */}
              <View style={s.inputRow}>
                {isMicActive ? (
                  <Pressable style={s.listeningRow} onPress={handleMicPress}>
                    <HugeiconsIcon icon={MicIcon} size={RV(18)} color={colors.primary} strokeWidth={1.5} />
                    <Text style={s.listeningText} numberOfLines={1}>
                      {partialTranscript || 'Listening… tap to stop'}
                    </Text>
                  </Pressable>
                ) : (
                  <TextInput
                    ref={inputRef}
                    style={s.input}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textSecondary}
                    onSubmitEditing={handleSend}
                    returnKeyType="send"
                    editable={!isProcessing}
                    multiline={false}
                  />
                )}

                {voiceInstalled && !isMicActive && (
                  <Pressable
                    style={[s.iconBtn, !micEnabled && s.disabled]}
                    onPress={handleMicPress}
                    disabled={!micEnabled}
                  >
                    <HugeiconsIcon
                      icon={MicIcon}
                      size={RV(20)}
                      color={micEnabled ? colors.primary : colors.textSecondary}
                      strokeWidth={1.5}
                    />
                  </Pressable>
                )}

                <Pressable
                  style={[s.sendBtn, (!inputText.trim() || isProcessing) && s.disabled]}
                  onPress={handleSend}
                  disabled={!inputText.trim() || isProcessing}
                >
                  <HugeiconsIcon icon={SendIcon} size={RV(17)} color="#fff" strokeWidth={1.5} />
                </Pressable>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
});

ChatBot.displayName = 'ChatBot';

const createStyles = (
  colors: ChatBotColors,
  fonts: ChatBotFonts,
  bottomInset: number,
  fabBottom: number,
  fabPosition: 'bottom-right' | 'bottom-left',
  sheetHeight: number,
) =>
  StyleSheet.create({
    fab: {
      position: 'absolute',
      bottom: RV(fabBottom) + bottomInset,
      ...(fabPosition === 'bottom-left' ? { left: RV(16) } : { right: RV(16) }),
      zIndex: 999,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.45,
      shadowRadius: 12,
      elevation: 12,
    },
    fabInner: {
      width: RV(56),
      height: RV(56),
      borderRadius: RV(28),
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    fabShine: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '52%',
      borderTopLeftRadius: RV(28),
      borderTopRightRadius: RV(28),
      backgroundColor: 'rgba(255,255,255,0.18)',
    },
    modalRoot: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    sheet: {
      height: sheetHeight,
      backgroundColor: colors.surface,
      borderTopLeftRadius: RV(22),
      borderTopRightRadius: RV(22),
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 22,
    },
    handle: {
      width: RV(40),
      height: RV(4),
      borderRadius: RV(2),
      backgroundColor: colors.borderLight,
      alignSelf: 'center',
      marginTop: RV(12),
      marginBottom: RV(4),
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: RV(18),
      paddingVertical: RV(12),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderLight,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: RV(12),
    },
    headerAvatar: {
      width: RV(40),
      height: RV(40),
      borderRadius: RV(20),
      backgroundColor: colors.backgroundLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: fonts.semiBold,
      fontWeight: fonts.semiBold ? undefined : '600',
      fontSize: RV(16),
      color: colors.textPrimary,
      letterSpacing: 0.1,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: RV(5),
      marginTop: RV(2),
    },
    statusDot: {
      width: RV(6),
      height: RV(6),
      borderRadius: RV(3),
    },
    headerSubtitle: {
      fontFamily: fonts.regular,
      fontSize: RV(12),
      color: colors.textSecondary,
    },
    messageList: {
      paddingVertical: RV(12),
      flexGrow: 1,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: RV(14),
      paddingTop: RV(12),
      paddingBottom: RV(12) + bottomInset,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderLight,
      gap: RV(8),
    },
    input: {
      flex: 1,
      minHeight: RV(46),
      borderRadius: RV(23),
      borderWidth: 1,
      borderColor: colors.borderLight,
      paddingHorizontal: RV(16),
      fontFamily: fonts.regular,
      fontSize: RV(15),
      color: colors.textPrimary,
      backgroundColor: colors.backgroundLight,
    },
    listeningRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: RV(10),
      minHeight: RV(46),
      borderRadius: RV(23),
      borderWidth: 1.5,
      borderColor: colors.primary,
      paddingHorizontal: RV(16),
      backgroundColor: colors.backgroundLight,
    },
    listeningText: {
      fontFamily: fonts.regular,
      fontSize: RV(14),
      color: colors.primary,
    },
    iconBtn: {
      width: RV(46),
      height: RV(46),
      borderRadius: RV(23),
      borderWidth: 1,
      borderColor: colors.borderLight,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.backgroundLight,
    },
    sendBtn: {
      width: RV(46),
      height: RV(46),
      borderRadius: RV(23),
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disabled: {
      opacity: 0.38,
    },
  });

export default ChatBot;
