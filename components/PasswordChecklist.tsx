import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, sizes, spacing, typography } from '@/constants/theme';
import { PASSWORD_RULES } from '@/lib/onboarding';

type PasswordChecklistProps = {
  password: string;
  /** After the field loses focus, unmet rules turn red instead of staying neutral. */
  showErrors: boolean;
};

type RuleState = 'met' | 'pending' | 'failed';

const ICON = sizes.checkbox;

/**
 * Live password requirements. Figma only has the static policy sentence, so this follows
 * common practice: each rule ticks green as soon as it is satisfied while typing.
 */
export function PasswordChecklist({ password, showErrors }: PasswordChecklistProps) {
  return (
    <View style={styles.list} accessibilityLabel="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const state: RuleState = rule.test(password) ? 'met' : showErrors ? 'failed' : 'pending';
        return (
          <View
            key={rule.key}
            style={styles.row}
            accessible
            accessibilityLabel={`${rule.label}: ${state === 'met' ? 'met' : 'not met'}`}
          >
            <RuleIcon state={state} />
            <Text style={[styles.label, { color: TEXT_COLOR[state] }]}>{rule.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const TEXT_COLOR: Record<RuleState, string> = {
  met: colors.textSuccess,
  pending: colors.textSecondary,
  failed: colors.textError,
};

function RuleIcon({ state }: { state: RuleState }) {
  const color = TEXT_COLOR[state];
  return (
    <Svg width={ICON} height={ICON} viewBox="0 0 18 18">
      <Circle cx={9} cy={9} r={7.5} stroke={color} strokeWidth={1.5} fill="none" />
      {state === 'met' ? (
        <Path d="M5.5 9.2 7.9 11.5l4.6-5" stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : state === 'failed' ? (
        <Path d="M6.5 6.5l5 5m0-5-5 5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      ) : null}
    </Svg>
  );
}

const styles = StyleSheet.create({
  list: { rowGap: spacing.xxs },
  row: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.xs },
  label: { ...typography.caption },
});
