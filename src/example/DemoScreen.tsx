/**
 * DemoScreen — generic showcase for react-native-ai-chatbot.
 *
 * Drop-in usage in any project:
 *
 *   import ChatBot from 'react-native-ai-chatbot';
 *
 *   // Minimal — pure AI chat
 *   <ChatBot geminiApiKey="YOUR_KEY" />
 *
 *   // With navigation + actions
 *   <ChatBot
 *     geminiApiKey="YOUR_KEY"
 *     appName="MyApp"
 *     routes={MY_ROUTES}
 *     actions={MY_ACTIONS}
 *     onNavigate={(screen) => navigation.navigate(screen)}
 *     onAction={(id) => handleAction(id)}
 *   />
 */

import React, { useCallback, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatBot from '../chatbot';
import type {
  ChatBotActionId,
  RouteDefinition,
  ActionDefinition,
} from '../chatbot';
// ─── Example: E-commerce app routes ─────────────────────────────────────────
const DEMO_ROUTES: RouteDefinition[] = [
  {
    screenName: 'ProductList',
    label: 'Products',
    description: 'Browse all products',
    keywords: ['products', 'shop', 'browse', 'catalog', 'store'],
  },
  {
    screenName: 'Cart',
    label: 'Cart',
    description: 'View shopping cart and checkout',
    keywords: ['cart', 'basket', 'checkout', 'buy'],
  },
  {
    screenName: 'Orders',
    label: 'My Orders',
    description: 'Order history and tracking',
    keywords: ['orders', 'my orders', 'order history', 'track', 'delivery'],
  },
  {
    screenName: 'Profile',
    label: 'Profile',
    description: 'Account settings and profile',
    keywords: ['profile', 'account', 'settings', 'me'],
  },
];

// ─── Example: E-commerce actions ─────────────────────────────────────────────
const DEMO_ACTIONS: ActionDefinition[] = [
  {
    actionId: 'add-to-cart',
    label: 'Add to Cart',
    description: 'Add current item to cart',
    keywords: ['add to cart', 'add', 'buy', 'purchase'],
  },
  {
    actionId: 'apply-coupon',
    label: 'Apply Coupon',
    description: 'Enter a discount coupon code',
    keywords: ['coupon', 'discount', 'promo', 'code', 'voucher'],
  },
  {
    actionId: 'contact-support',
    label: 'Contact Support',
    description: 'Reach customer support',
    keywords: ['support', 'help', 'contact', 'issue', 'problem'],
  },
];

const ACCENT = '#4C4AF0';
const SURFACE = '#F5F6FA';
const TEXT_PRIMARY = '#1A1A2E';
const TEXT_SUB = '#8B8FA8';
const BORDER = '#E8E9F0';
const WHITE = '#fff';
const SUCCESS = '#22C55E';
const WARNING = '#F59E0B';

const FEATURE_CARDS = [
  {
    icon: '💬',
    title: 'Pure Chat',
    desc: 'Works as a general AI assistant. No routes or actions needed.',
    bg: '#EEF2FF',
    accent: ACCENT,
  },
  {
    icon: '🧭',
    title: 'Smart Navigation',
    desc: 'Understands "go to orders" → calls your navigator automatically.',
    bg: '#F0FDF4',
    accent: SUCCESS,
  },
  {
    icon: '⚡',
    title: 'Action Triggers',
    desc: '"Apply coupon" → fires onAction("apply-coupon") in your app.',
    bg: '#FFFBEB',
    accent: WARNING,
  },
  {
    icon: '🎨',
    title: 'Fully Themeable',
    desc: 'Pass colors, fonts, title, welcome message — fits any design system.',
    bg: '#FDF4FF',
    accent: '#A855F7',
  },
  {
    icon: '🎙️',
    title: 'Voice Ready',
    desc: 'Install @react-native-voice/voice for voice-to-text input.',
    bg: '#FFF1F2',
    accent: '#F43F5E',
  },
  {
    icon: '📦',
    title: 'Zero Lock-in',
    desc: 'Works with any navigation lib, state manager, and backend.',
    bg: '#F0F9FF',
    accent: '#0EA5E9',
  },
];

export default function DemoScreen() {
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [lastNav, setLastNav] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const handleAction = useCallback((actionId: ChatBotActionId) => {
    setLastAction(actionId);
    Alert.alert(
      '⚡ Action Triggered',
      `actionId: "${actionId}"\n\nIn your app:\nonAction={(id) => yourHandler(id)}`,
    );
  }, []);

  const handleNavigate = useCallback((screenName: string) => {
    setLastNav(screenName);
    Alert.alert(
      '🧭 Navigate Triggered',
      `screenName: "${screenName}"\n\nIn your app:\nonNavigate={(s) => navigation.navigate(s)}`,
    );
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={WHITE} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.packageBadge}>
            <Text style={styles.packageBadgeText}>react-native-ai-chatbot</Text>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>AI</Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>
          AI Chatbot for{'\n'}Any React Native App
        </Text>
        <Text style={styles.heroSub}>
          Drop-in Gemini-powered assistant — chat, navigate, trigger actions.
          Works with any project, any navigator, any design system.
        </Text>

        {/* ── Features grid ── */}
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featureGrid}>
          {FEATURE_CARDS.map(card => (
            <View
              key={card.title}
              style={[styles.featureCard, { backgroundColor: card.bg }]}
            >
              <Text style={styles.featureIcon}>{card.icon}</Text>
              <Text style={[styles.featureTitle, { color: card.accent }]}>
                {card.title}
              </Text>
              <Text style={styles.featureDesc}>{card.desc}</Text>
            </View>
          ))}
        </View>

        {/* ── Live demo config ── */}
        <Text style={styles.sectionTitle}>Live Demo Config</Text>
        <View style={styles.configCard}>
          <ConfigRow label="appName" value='"E-Commerce Demo"' />
          <ConfigRow label="routes" value={`[${DEMO_ROUTES.length} screens]`} />
          <ConfigRow
            label="actions"
            value={`[${DEMO_ACTIONS.length} actions]`}
          />
          <ConfigRow label="fabPosition" value='"bottom-right"' />
        </View>

        {/* ── Activity log ── */}
        <View style={styles.logCard}>
          <View style={styles.logHeader}>
            <View
              style={[
                styles.logDot,
                { backgroundColor: chatOpen ? SUCCESS : BORDER },
              ]}
            />
            <Text style={styles.logTitle}>
              Bot Activity {chatOpen ? '(open)' : ''}
            </Text>
          </View>
          <View style={styles.logRow}>
            <Text style={styles.logKey}>Last action</Text>
            <Text
              style={[styles.logVal, { color: lastAction ? ACCENT : TEXT_SUB }]}
            >
              {lastAction ?? 'none yet'}
            </Text>
          </View>
          <View style={styles.logRow}>
            <Text style={styles.logKey}>Last navigate</Text>
            <Text
              style={[styles.logVal, { color: lastNav ? SUCCESS : TEXT_SUB }]}
            >
              {lastNav ?? 'none yet'}
            </Text>
          </View>
          <Text style={styles.logHint}>
            Tap the purple FAB ↘ · Try: "show my orders", "apply coupon", or
            just chat
          </Text>
        </View>

        {/* ── Usage snippet ── */}
        <Text style={styles.sectionTitle}>Quick Start</Text>
        <View style={styles.codeCard}>
          <Text style={styles.codeComment}>{'// Minimal — pure chat'}</Text>
          <Text style={styles.codeBlock}>
            {
              'import ChatBot from \'react-native-ai-chatbot\';\n\n<ChatBot geminiApiKey="YOUR_KEY" />'
            }
          </Text>
        </View>
        <View style={[styles.codeCard, { marginTop: 8 }]}>
          <Text style={styles.codeComment}>{'// Full config'}</Text>
          <Text style={styles.codeBlock}>{`<ChatBot
  geminiApiKey="YOUR_KEY"
  appName="MyApp"
  routes={MY_ROUTES}
  actions={MY_ACTIONS}
  onNavigate={(s) => nav.navigate(s)}
  onAction={(id) => handleAction(id)}
  title="Assistant"
  colors={{ primary: '#FF6B6B' }}
  fabPosition="bottom-right"
/>`}</Text>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* ── ChatBot FAB ── */}
      <ChatBot
        appName="E-Commerce Demo"
        routes={DEMO_ROUTES}
        actions={DEMO_ACTIONS}
        onAction={handleAction}
        onNavigate={handleNavigate}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
        title="Shop Assistant"
        welcomeMessage="Hi! I can help you browse products, track orders, or apply coupons. What do you need?"
        placeholder="Ask anything…"
      />
    </SafeAreaView>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.configRow}>
      <Text style={styles.configKey}>{label}</Text>
      <Text style={styles.configVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: WHITE,
  },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  packageBadge: {
    backgroundColor: SURFACE,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: BORDER,
  },
  packageBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: ACCENT,
    letterSpacing: 0.2,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: WHITE,
    fontSize: 13,
    fontWeight: '700',
  },

  // Hero
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    lineHeight: 36,
    marginBottom: 10,
  },
  heroSub: {
    fontSize: 14,
    color: TEXT_SUB,
    lineHeight: 21,
    marginBottom: 28,
  },

  // Section
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: TEXT_SUB,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },

  // Feature grid
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  featureCard: {
    width: '47.5%',
    borderRadius: 14,
    padding: 14,
  },
  featureIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 11,
    color: TEXT_SUB,
    lineHeight: 16,
  },

  // Config card
  configCard: {
    backgroundColor: SURFACE,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 16,
    gap: 8,
  },
  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  configKey: {
    fontSize: 12,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    width: 100,
  },
  configVal: {
    fontSize: 12,
    color: ACCENT,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    flex: 1,
  },

  // Activity log
  logCard: {
    backgroundColor: SURFACE,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: BORDER,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  logDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  logTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  logRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
    alignItems: 'center',
  },
  logKey: {
    fontSize: 12,
    color: TEXT_SUB,
    width: 100,
  },
  logVal: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  logHint: {
    marginTop: 10,
    fontSize: 11,
    color: TEXT_SUB,
    fontStyle: 'italic',
    lineHeight: 16,
  },

  // Code cards
  codeCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 16,
    marginBottom: 4,
  },
  codeComment: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#64748B',
    marginBottom: 6,
  },
  codeBlock: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: '#93C5FD',
    lineHeight: 20,
  },

  spacer: { height: 80 },
});
