import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { OTP_LENGTH, OtpInput } from '@/components/OtpInput';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, pressedOpacity, scale, sizes, spacing, typography } from '@/constants/theme';
import { formatCountdown } from '@/hooks/useCountdown';
import { usePressGuard } from '@/hooks/usePressGuard';

// Shared by "Update phone — Confirm identity" (361:43) and "Verify new number" (361:75).
const HEADING_TO_SUBTITLE = scale(18);
const SUBTITLE_TO_CODE = scale(42);
const CODE_TO_MESSAGE = scale(12);
const RESEND_GAP = scale(22);
const LINK_GAP = scale(25);

type CodeStepProps = {
  headerTitle: string;
  heading: string;
  subtitle: string;
  code: string;
  onCodeChange: (code: string) => void;
  submitLabel: string;
  busy: boolean;
  /** May return a promise: taps and auto-submit are ignored until it settles. */
  onSubmit: () => unknown;
  /** Figma places the CTA at a fixed Y so it clears the keyboard; this is code boxes → button. */
  codeToButton: number;
  error?: string;
  notice?: string;
  /** Seconds until resend is allowed; 0 shows the tappable "Resend code". */
  resendIn: number;
  onResend: () => void;
  linkLabel: string;
  onLinkPress: () => void;
  onClose: () => void;
};

/** Heading + 6-digit code + CTA + resend countdown + escape link. */
export function CodeStep({
  headerTitle,
  heading,
  subtitle,
  code,
  onCodeChange,
  submitLabel,
  busy,
  onSubmit,
  codeToButton,
  error,
  notice,
  resendIn,
  onResend,
  linkLabel,
  onLinkPress,
  onClose,
}: CodeStepProps) {
  const resend = usePressGuard(onResend);
  const submit = usePressGuard(onSubmit);
  const resendSlop = Math.max(0, (sizes.touchTarget - typography.labelRelaxed.lineHeight) / 2);

  // Submit once, as soon as the sixth digit lands (typed, pasted or autofilled). A rejected code
  // makes the parent clear the field, which re-arms this.
  const submitted = useRef(false);
  useEffect(() => {
    if (code.length < OTP_LENGTH) {
      submitted.current = false;
      return;
    }
    if (!submitted.current && !busy) {
      submitted.current = true;
      submit();
    }
  }, [code, busy, submit]);

  return (
    <Screen scroll avoidKeyboard>
      <FlowHeader title={headerTitle} onClose={onClose} />
      <Text style={styles.heading} accessibilityRole="header">
        {heading}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={styles.code}>
        <OtpInput value={code} onChange={onCodeChange} invalid={Boolean(error)} />
      </View>
      {/* Message sits in the gap above the CTA so the button never moves. */}
      <View style={{ minHeight: codeToButton }}>
        <Text
          style={[styles.message, error ? styles.error : styles.notice]}
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
        >
          {error ?? notice ?? ''}
        </Text>
      </View>

      <Button
        size="compact"
        label={submitLabel}
        onPress={submit}
        loading={busy}
        disabled={code.length !== OTP_LENGTH}
      />

      {resendIn > 0 ? (
        <Text style={[styles.resend, styles.resendWaiting]}>
          {`Resend code in ${formatCountdown(resendIn)}`}
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Resend code"
          hitSlop={{ top: resendSlop, bottom: resendSlop, left: 8, right: 8 }}
          onPress={resend}
          style={({ pressed }) => [styles.resend, pressed && { opacity: pressedOpacity }]}
        >
          <Text style={styles.resendReady}>Resend code</Text>
        </Pressable>
      )}

      <TextLink
        label={linkLabel}
        onPress={onLinkPress}
        textStyle={typography.labelRelaxed}
        style={styles.link}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.textPrimary },
  subtitle: { ...typography.link, color: colors.textSecondary, marginTop: HEADING_TO_SUBTITLE },
  code: { marginTop: SUBTITLE_TO_CODE },
  message: { ...typography.caption, marginTop: CODE_TO_MESSAGE },
  error: { color: colors.textError },
  notice: { color: colors.textSuccess },
  resend: { marginTop: RESEND_GAP, alignSelf: 'center' },
  resendWaiting: { ...typography.labelRelaxed, color: colors.textSecondary },
  resendReady: { ...typography.labelRelaxed, color: colors.bgBrand },
  link: { marginTop: LINK_GAP, alignSelf: 'center', marginBottom: spacing.gutter },
});
