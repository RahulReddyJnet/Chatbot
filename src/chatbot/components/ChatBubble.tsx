import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { RV } from '../theme';
import type { ChatBotColors, ChatBotFonts } from '../theme';
import TypingIndicator from './TypingIndicator';
import type { ChatMessage } from '../types';

type Props = {
  message: ChatMessage;
  colors: ChatBotColors;
  fonts: ChatBotFonts;
};

const ChatBubble = memo(({ message, colors, fonts }: Props) => {
  const isUser = message.role === 'user';
  const isEmpty = message.content === '';

  const s = useMemo(() => createStyles(colors, fonts), [colors, fonts]);

  return (
    <View style={[s.row, isUser ? s.rowUser : s.rowAssistant]}>
      {!isUser && (
        <View style={s.avatar}>
          <Text style={s.avatarText}>AI</Text>
        </View>
      )}
      <View style={[s.bubble, isUser ? s.bubbleUser : s.bubbleAssistant]}>
        {isEmpty && !isUser ? (
          <TypingIndicator colors={colors} />
        ) : (
          <Text style={[s.text, isUser ? s.textUser : s.textAssistant]}>
            {message.content}
          </Text>
        )}
      </View>
    </View>
  );
});

ChatBubble.displayName = 'ChatBubble';

const createStyles = (colors: ChatBotColors, fonts: ChatBotFonts) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginVertical: RV(5),
      paddingHorizontal: RV(14),
    },
    rowUser: { justifyContent: 'flex-end' },
    rowAssistant: { justifyContent: 'flex-start' },
    avatar: {
      width: RV(30),
      height: RV(30),
      borderRadius: RV(15),
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: RV(8),
      marginBottom: RV(2),
    },
    avatarText: {
      color: '#fff',
      fontFamily: fonts.bold,
      fontSize: RV(10),
      fontWeight: fonts.bold ? undefined : '700',
    },
    bubble: {
      maxWidth: '78%',
      borderRadius: RV(16),
      paddingHorizontal: RV(14),
      paddingVertical: RV(10),
    },
    bubbleUser: {
      backgroundColor: colors.primary,
      borderBottomRightRadius: RV(4),
    },
    bubbleAssistant: {
      backgroundColor: colors.backgroundLight,
      borderBottomLeftRadius: RV(4),
    },
    text: {
      fontFamily: fonts.regular,
      fontSize: RV(15),
      lineHeight: RV(22),
    },
    textUser: { color: '#fff' },
    textAssistant: { color: colors.textPrimary },
  });

export default ChatBubble;
