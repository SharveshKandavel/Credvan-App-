import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CredvanMark } from '@/components/CredvanMark';
import { TextLink } from '@/components/TextLink';
import {
  borders,
  colors,
  fontScaleCap,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  touchSlop,
  typography,
} from '@/constants/theme';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { announce } from '@/lib/a11y';
import { SAMPLE_DATA, SIMULATE_SUPPORT_CHAT } from '@/lib/constants';
import { goBack } from '@/lib/navigation';

const sendIcon = require('@/assets/icons/settings/send.svg');

type Message = { id: string; from: 'agent' | 'user'; text: string };

// Figma "Credvan Support — Chat" (612:597)
const GREETING: Message = {
  id: 'greeting',
  from: 'agent',
  text: 'Hi! Thanks for reaching out to Credvan Support. How can I help you today?',
};
/** The conversation drawn in Figma, shown in development builds so the layout can be reviewed. */
const SAMPLE_CONVERSATION: Message[] = [
  GREETING,
  { id: 's1', from: 'user', text: 'I have a question about my transfer. It has been pending for 2 days.' },
  { id: 's2', from: 'agent', text: 'Thanks for letting us know. We are taking a look into this from our end.' },
  { id: 's3', from: 'user', text: 'Okay' },
  { id: 's4', from: 'agent', text: 'Is there anything else that we can assist you with in the meantime?' },
  {
    id: 's5',
    from: 'agent',
    text: 'It was a pleasure assisting you. Have a wonderful day. We value your opinion and the time that you take to get in contact with us. If you ever need anything else do not hesitate to reach out.',
  },
];

const HEADER_HEIGHT = scale(60);
const BUBBLE_MAX = scale(260);
const AVATAR = { width: scale(40), height: scale(28) };
const LOGO_SMALL = { width: scale(36), height: scale(14.4) };
const LOGO_HEADER = { width: scale(60), height: scale(24) };
const MAX_MESSAGE_LENGTH = 1000;
const CORNER = scale(16);
const TAIL = scale(4);

type RowProps = { from: Message['from']; text: string; first: boolean };

/** One chat bubble; memoised so typing in the composer doesn't re-render the whole thread. */
const MessageRow = memo(function MessageRow({ from, text, first }: RowProps) {
  if (from === 'agent') {
    return (
      <View style={styles.agentRow}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {first ? <CredvanMark width={LOGO_SMALL.width} height={LOGO_SMALL.height} /> : null}
        </View>
        <View style={styles.agentColumn}>
          {first ? <Text style={styles.label}>CREDVAN SUPPORT</Text> : null}
          <View style={[styles.bubble, styles.agentBubble, first && styles.agentTail]}>
            <Text style={styles.agentText} maxFontSizeMultiplier={fontScaleCap.body}>
              {text}
            </Text>
          </View>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.userRow}>
      <View style={[styles.bubble, styles.userBubble]}>
        <Text style={styles.userText} maxFontSizeMultiplier={fontScaleCap.body} accessibilityLabel={`You: ${text}`}>
          {text}
        </Text>
      </View>
    </View>
  );
});

export default function SupportChatScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>(SAMPLE_DATA ? SAMPLE_CONVERSATION : [GREETING]);
  const [draft, setDraft] = useState('');
  const scroller = useRef<ScrollView>(null);
  const counter = useRef(0);
  const reduceMotion = useReduceMotion();
  const replyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // The development-only stand-in reply must not fire after the screen is gone.
  useEffect(() => () => clearTimeout(replyTimer.current), []);

  const push = (m: Omit<Message, 'id'>) => {
    counter.current += 1;
    setMessages((list) => [...list, { ...m, id: `m${counter.current}` }]);
  };

  const onSend = () => {
    const text = draft.trim();
    if (!text) return;
    push({ from: 'user', text });
    setDraft('');
    // Development only: no support agents are connected, so this reply is a stand-in.
    clearTimeout(replyTimer.current);
    replyTimer.current = setTimeout(() => {
      const reply = 'Thanks for your message. A Credvan Support agent will reply here shortly.';
      push({ from: 'agent', text: reply });
      announce(`Credvan Support: ${reply}`);
    }, 900);
  };

  const onEnd = () =>
    Alert.alert('End chat?', 'You can start a new chat any time from the Help center.', [
      { text: 'Keep chatting', style: 'cancel' },
      { text: 'End chat', style: 'destructive', onPress: () => goBack() },
    ]);

  // Group consecutive agent messages so only the first shows the name and the pointed corner.
  const rows = useMemo(() => messages.map((m, i) => ({ ...m, first: messages[i - 1]?.from !== m.from })), [messages]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={{ height: insets.top }} />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={spacing.md}
            onPress={() => goBack()}
            style={({ pressed }) => pressed && { opacity: pressedOpacity }}
          >
            <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.glyph}>‹</Text>
          </Pressable>
          <View style={styles.headerAvatar}>
            <CredvanMark width={LOGO_HEADER.width} height={LOGO_HEADER.height} />
          </View>
          <Text style={styles.agentName} accessibilityRole="header">
            Credvan Support
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="End chat"
          hitSlop={touchSlop(0, typography.captionMedium.lineHeight)}
          onPress={onEnd}
          style={({ pressed }) => pressed && { opacity: pressedOpacity }}
        >
          <Text style={styles.endChat}>End Chat</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroller}
          style={styles.flex}
          contentContainerStyle={styles.chat}
          onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: !reduceMotion })}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          <View style={styles.separator}>
            <View style={styles.line} />
            <Text style={styles.today}>Today</Text>
            <View style={styles.line} />
          </View>

          {rows.map((m) => (
            <MessageRow key={m.id} from={m.from} text={m.text} first={m.first} />
          ))}
        </ScrollView>

        {SIMULATE_SUPPORT_CHAT ? (
          <View style={[styles.composer, { paddingBottom: spacing.xxs * 2 + insets.bottom }]}>
            <TextInput
              accessibilityLabel="Type a message"
              value={draft}
              onChangeText={setDraft}
              placeholder="Type a message…"
              placeholderTextColor={colors.bgBrand}
              onSubmitEditing={onSend}
              returnKeyType="send"
              submitBehavior="submit"
              maxLength={MAX_MESSAGE_LENGTH}
              maxFontSizeMultiplier={fontScaleCap.control}
              enablesReturnKeyAutomatically
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: draft.trim() === '' }}
              disabled={draft.trim() === ''}
              onPress={onSend}
              style={({ pressed }) => [
                styles.send,
                draft.trim() === '' && styles.sendDisabled,
                pressed && { opacity: pressedOpacity },
              ]}
            >
              <Image source={sendIcon} style={styles.sendIcon} accessible={false} />
            </Pressable>
          </View>
        ) : (
          <View style={[styles.composer, styles.unavailable, { paddingBottom: spacing.xxs * 2 + insets.bottom }]}>
            <Text style={styles.unavailableText}>Chat isn’t available yet.</Text>
            <TextLink label="Contact support" onPress={() => router.push('/contact-support')} />
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  flex: { flex: 1 },
  header: {
    minHeight: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderBottomWidth: borders.thin,
    borderBottomColor: colors.borderDefault,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.xxs * 2, flexShrink: 1 },
  glyph: { ...typography.headerGlyph26, color: colors.bgBrand },
  headerAvatar: { width: scale(64), height: scale(36), alignItems: 'center', justifyContent: 'center' },
  agentName: { ...typography.cardTitle, color: colors.bgBrand },
  endChat: { ...typography.captionMedium, color: colors.bgBrand },
  chat: { padding: spacing.md, rowGap: spacing.xxs * 2 },
  separator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', columnGap: spacing.xs },
  line: { width: scale(100), height: borders.thin, backgroundColor: colors.borderDefault },
  today: { ...typography.labelSmall, fontSize: typography.calLegend.fontSize, color: colors.bgBrand },
  agentRow: { flexDirection: 'row', alignItems: 'flex-end', columnGap: spacing.xs },
  avatar: { width: AVATAR.width, height: AVATAR.height, alignItems: 'center', justifyContent: 'center' },
  agentColumn: { maxWidth: BUBBLE_MAX, rowGap: 2 },
  label: { ...typography.chatLabel, letterSpacing: 0.3, color: colors.bgBrand },
  userRow: { alignItems: 'flex-end' },
  bubble: { maxWidth: BUBBLE_MAX, paddingHorizontal: scale(14), paddingVertical: spacing.sm },
  agentBubble: { backgroundColor: colors.chatBubble, borderRadius: CORNER },
  agentTail: { borderTopLeftRadius: TAIL },
  userBubble: {
    backgroundColor: colors.bgBrand,
    borderTopLeftRadius: CORNER,
    borderTopRightRadius: TAIL,
    borderBottomLeftRadius: CORNER,
    borderBottomRightRadius: CORNER,
  },
  agentText: { ...typography.chatMessage, color: colors.bgBrand },
  userText: { ...typography.chatMessage, color: colors.textInverse },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxs * 2,
    borderTopWidth: borders.thin,
    borderTopColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  input: {
    ...typography.chatMessage,
    flex: 1,
    minHeight: sizes.composer,
    paddingHorizontal: spacing.md,
    borderRadius: radii.field,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    color: colors.bgBrand,
  },
  send: {
    width: sizes.composer,
    height: sizes.composer,
    borderRadius: radii.field,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
  sendIcon: { width: sizes.iconSm, height: sizes.iconSm },
  unavailable: { flexDirection: 'column', justifyContent: 'center', alignItems: 'center', rowGap: spacing.xxs, minHeight: scale(80) },
  unavailableText: { ...typography.bodySm, color: colors.textSecondary, textAlign: 'center' },
});
