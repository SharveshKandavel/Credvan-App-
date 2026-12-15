/**
 * Design tokens extracted from Figma — "Credvan Employee Mobile App — Core Flow"
 * (file 553jS0sC62YRXCgGLtE8C9). The only source of colors, type, spacing and radii.
 * Names mirror the Figma variables where one exists (`--color-bg-brand` → colors.bgBrand).
 */
import { Dimensions, PixelRatio, type TextStyle } from 'react-native';

/** Figma frame size (iPhone 16 Pro). Every pt value below is measured on this frame. */
export const designFrame = { width: 402, height: 874 } as const;

/**
 * Phones narrower than the Figma frame (e.g. Galaxy S24, 360dp) get a proportionally smaller
 * copy of the design instead of overflowing; wider phones keep the exact Figma values.
 * The app is portrait-only, so the short side is read once at start-up.
 */
const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
export const layoutScale = Math.min(1, Math.min(windowWidth, windowHeight) / designFrame.width);
/** Type shrinks half as much as layout so small copy stays readable. */
const typeScale = 1 - (1 - layoutScale) / 2;

/** Scale a Figma pt measurement (spacing, size, radius, offset) to this device. */
export function scale(pt: number): number {
  return PixelRatio.roundToNearestPixel(pt * layoutScale);
}

function scaleType(pt: number): number {
  return PixelRatio.roundToNearestPixel(pt * typeScale);
}

export const colors = {
  // Figma variables
  bgBrand: '#091E6B',
  bgSurface: '#FFFFFF',
  bgApp: '#F5F7FA',
  textPrimary: '#0E1726',
  textSecondary: '#667085',
  textInverse: '#FFFFFF',
  borderDefault: '#D8DEE8',
  // Raw values used in frames without a variable
  bgOnboardingButton: '#0D1B5E',
  borderNeutral: '#D1D1D6',
  borderControl: '#6B6B70',
  textNeutral: '#0A0A0A',
  textMuted: '#6B6B70',
  textLink: '#0D1B5E',
  // Darkened from Figma's #1F8C52 (4.3:1 on white) to #17753F (5.6:1) so small success text passes AA.
  textSuccess: '#17753F',
  textError: '#BF2626', // "Inline error space" on the auth frames
  shadowBrand: '#091E6B',
  // Home / cash-out frames
  bgAccentSubtle: '#EBF0FF',
  bgAccent: '#B9CCFF',
  textBrand: '#2859C5',
  overlayOnBrand: 'rgba(255,255,255,0.15)',
  bgDisabled: '#C9CCD4',
  danger: '#B81A1F', // destructive actions (Close my account)
  scrim: 'rgba(14,23,38,0.5)', // behind dialogs
  skeleton: '#F2F5FC', // loading placeholders
  chatBubble: '#F0F2F5', // agent message bubbles
  // Printed statement document (Figma 651:232) — a paper artifact with its own neutral palette
  docLabel: '#555555',
  docText: '#1A1A1A',
  docBody: '#444444',
  docRule: '#DADADA',
  docRuleLight: '#E8E8E8',
  docBand: '#F8F9FF',
  docHeading: '#0D1B5E',
  docProcessing: '#E07800',
  docCompleted: '#1A7A34',
  statusDanger: '#C53B4B', // inline error copy in the Transfer flow frames
  // textSecondary (#667085) is 4.36:1 on the unread tint; this is 4.8:1 for 10–14pt text there.
  textSecondaryOnTint: '#5F6A7E',
} as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

type TypeStyle = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>;

export const typography = {
  display: { fontFamily: fonts.bold, fontSize: scaleType(32), lineHeight: scaleType(38) },
  title: { fontFamily: fonts.bold, fontSize: scaleType(25), lineHeight: scaleType(30) },
  backGlyph: { fontFamily: fonts.regular, fontSize: scaleType(34), lineHeight: scaleType(36) },
  bodyXl: { fontFamily: fonts.regular, fontSize: scaleType(18), lineHeight: scaleType(26) },
  bodyLg: { fontFamily: fonts.regular, fontSize: scaleType(17), lineHeight: scaleType(25) },
  bodyMd: { fontFamily: fonts.regular, fontSize: scaleType(16), lineHeight: scaleType(24) },
  button: { fontFamily: fonts.semibold, fontSize: scaleType(17), lineHeight: scaleType(22) },
  cardTitle: { fontFamily: fonts.semibold, fontSize: scaleType(16), lineHeight: scaleType(22) },
  link: { fontFamily: fonts.regular, fontSize: scaleType(15), lineHeight: scaleType(22) },
  linkStrong: { fontFamily: fonts.semibold, fontSize: scaleType(15), lineHeight: scaleType(22) },
  fieldValue: { fontFamily: fonts.regular, fontSize: scaleType(15), lineHeight: scaleType(20) },
  bodySm: { fontFamily: fonts.regular, fontSize: scaleType(14), lineHeight: scaleType(20) },
  bodySmStrong: { fontFamily: fonts.semibold, fontSize: scaleType(14), lineHeight: scaleType(20) },
  bodySmRelaxed: { fontFamily: fonts.regular, fontSize: scaleType(14), lineHeight: scaleType(21) },
  caption: { fontFamily: fonts.regular, fontSize: scaleType(13), lineHeight: scaleType(18) },
  label: { fontFamily: fonts.semibold, fontSize: scaleType(13), lineHeight: scaleType(18) },
  linkSm: { fontFamily: fonts.semibold, fontSize: scaleType(13), lineHeight: scaleType(20) },
  helper: { fontFamily: fonts.regular, fontSize: scaleType(12), lineHeight: scaleType(18) },
  fieldAction: { fontFamily: fonts.semibold, fontSize: scaleType(12), lineHeight: scaleType(18) },
  legal: { fontFamily: fonts.regular, fontSize: scaleType(10), lineHeight: scaleType(14) },
  // Account / cash-out flow frames
  notifGroup: { fontFamily: fonts.bold, fontSize: scaleType(13), lineHeight: scaleType(16) },
  notifTitle: { fontFamily: fonts.semibold, fontSize: scaleType(14), lineHeight: scaleType(17) },
  notifBody: { fontFamily: fonts.regular, fontSize: scaleType(13), lineHeight: scaleType(16) },
  notifTime: { fontFamily: fonts.regular, fontSize: scaleType(10), lineHeight: scaleType(12) },
  emptyTitle: { fontFamily: fonts.bold, fontSize: scaleType(24), lineHeight: scaleType(30) },
  // Shifts frames
  calMonth: { fontFamily: fonts.bold, fontSize: scaleType(16), lineHeight: scaleType(22) },
  calNav: { fontFamily: fonts.regular, fontSize: scaleType(22), lineHeight: scaleType(31) },
  calWeekday: { fontFamily: fonts.bold, fontSize: scaleType(11), lineHeight: scaleType(15) },
  calDay: { fontFamily: fonts.regular, fontSize: scaleType(13), lineHeight: scaleType(18) },
  calDayActive: { fontFamily: fonts.bold, fontSize: scaleType(13), lineHeight: scaleType(18) },
  calLegend: { fontFamily: fonts.regular, fontSize: scaleType(11), lineHeight: scaleType(15) },
  tab: { fontFamily: fonts.bold, fontSize: scaleType(13), lineHeight: scaleType(18) },
  titleMd: { fontFamily: fonts.bold, fontSize: scaleType(18), lineHeight: scaleType(25) },
  shiftTag: { fontFamily: fonts.bold, fontSize: scaleType(10), lineHeight: scaleType(14) },
  shiftMeta: { fontFamily: fonts.regular, fontSize: scaleType(12), lineHeight: scaleType(17) },
  earningsValue: { fontFamily: fonts.bold, fontSize: scaleType(15), lineHeight: scaleType(21) },
  body15: { fontFamily: fonts.regular, fontSize: scaleType(15), lineHeight: scaleType(21) },
  pageTitle: { fontFamily: fonts.semibold, fontSize: scaleType(22), lineHeight: scaleType(31) },
  heroTitle: { fontFamily: fonts.bold, fontSize: scaleType(24), lineHeight: scaleType(30) },
  heroAmount: { fontFamily: fonts.bold, fontSize: scaleType(26), lineHeight: scaleType(36) },
  heroAccess: { fontFamily: fonts.bold, fontSize: scaleType(21), lineHeight: scaleType(29) },
  detailLabel: { fontFamily: fonts.medium, fontSize: scaleType(11), lineHeight: scaleType(15) },
  bookingCta: { fontFamily: fonts.semibold, fontSize: scaleType(17), lineHeight: scaleType(24) },
  confirmHeading: { fontFamily: fonts.bold, fontSize: scaleType(28), lineHeight: scaleType(39) },
  bookedTitle: { fontFamily: fonts.bold, fontSize: scaleType(19), lineHeight: scaleType(27) },
  chip: { fontFamily: fonts.bold, fontSize: scaleType(12), lineHeight: scaleType(16) },
  accessLine: { fontFamily: fonts.bold, fontSize: scaleType(20), lineHeight: scaleType(28) },
  accessLineSm: { fontFamily: fonts.bold, fontSize: scaleType(17), lineHeight: scaleType(24) },
  summaryStrong: { fontFamily: fonts.semibold, fontSize: scaleType(16), lineHeight: scaleType(22) },
  pageTitle23: { fontFamily: fonts.bold, fontSize: scaleType(23), lineHeight: scaleType(32) },
  cardNumber22: { fontFamily: fonts.bold, fontSize: scaleType(22), lineHeight: scaleType(31) },
  activityTitle: { fontFamily: fonts.semibold, fontSize: scaleType(28), lineHeight: scaleType(34) },
  tabLabel15: { fontFamily: fonts.semibold, fontSize: scaleType(15), lineHeight: scaleType(20) },
  amount18: { fontFamily: fonts.semibold, fontSize: scaleType(18), lineHeight: scaleType(24) },
  labelSmall: { fontFamily: fonts.medium, fontSize: scaleType(12), lineHeight: scaleType(16) },
  glyphBack28: { fontFamily: fonts.semibold, fontSize: scaleType(28), lineHeight: scaleType(34) },
  docRow: { fontFamily: fonts.semibold, fontSize: scaleType(15), lineHeight: scaleType(20) },
  feedbackTitle: { fontFamily: fonts.semibold, fontSize: scaleType(22), lineHeight: scaleType(30) },
  chatMessage: { fontFamily: fonts.regular, fontSize: scaleType(14), lineHeight: scaleType(20) },
  chatLabel: { fontFamily: fonts.semibold, fontSize: scaleType(10), lineHeight: scaleType(14) },
  headerGlyph26: { fontFamily: fonts.regular, fontSize: scaleType(26), lineHeight: scaleType(30) },
  heading24: { fontFamily: fonts.bold, fontSize: scaleType(24), lineHeight: scaleType(34) },
  heading27: { fontFamily: fonts.bold, fontSize: scaleType(27), lineHeight: scaleType(38) },
  faqTitle: { fontFamily: fonts.bold, fontSize: scaleType(16), lineHeight: scaleType(22) },
  sectionMd: { fontFamily: fonts.semibold, fontSize: scaleType(18), lineHeight: scaleType(25) },
  flowBackGlyph: { fontFamily: fonts.regular, fontSize: scaleType(32), lineHeight: scaleType(32) },
  amountDisplay: { fontFamily: fonts.bold, fontSize: scaleType(40), lineHeight: scaleType(46) },
  amountInput: { fontFamily: fonts.bold, fontSize: scaleType(38), lineHeight: scaleType(46) },
  greeting: { fontFamily: fonts.bold, fontSize: scaleType(18), lineHeight: scaleType(24) },
  sectionTitle: { fontFamily: fonts.semibold, fontSize: scaleType(20), lineHeight: scaleType(26) },
  captionMedium: { fontFamily: fonts.medium, fontSize: scaleType(13), lineHeight: scaleType(18) },
  captionStrong: { fontFamily: fonts.bold, fontSize: scaleType(13), lineHeight: scaleType(18) },
  captionRelaxed: { fontFamily: fonts.regular, fontSize: scaleType(13), lineHeight: scaleType(19) },
  badge: { fontFamily: fonts.semibold, fontSize: scaleType(13), lineHeight: scaleType(16) },
  microBold: { fontFamily: fonts.bold, fontSize: scaleType(11), lineHeight: scaleType(16) },
  microSemibold: { fontFamily: fonts.semibold, fontSize: scaleType(11), lineHeight: scaleType(16) },
  micro: { fontFamily: fonts.regular, fontSize: scaleType(12), lineHeight: scaleType(16) },
  stat: { fontFamily: fonts.bold, fontSize: scaleType(22), lineHeight: scaleType(28) },
  roleTitle: { fontFamily: fonts.bold, fontSize: scaleType(17), lineHeight: scaleType(22) },
  rowStrong: { fontFamily: fonts.semibold, fontSize: scaleType(15), lineHeight: scaleType(21) },
  navLabel: { fontFamily: fonts.regular, fontSize: scaleType(10), lineHeight: scaleType(12) },
  navLabelActive: { fontFamily: fonts.bold, fontSize: scaleType(10), lineHeight: scaleType(12) },
  headerTitle: { fontFamily: fonts.semibold, fontSize: scaleType(18), lineHeight: scaleType(24) },
  heading: { fontFamily: fonts.bold, fontSize: scaleType(28), lineHeight: scaleType(34) },
  profileName: { fontFamily: fonts.bold, fontSize: scaleType(26), lineHeight: scaleType(32) },
  rowChevron: { fontFamily: fonts.regular, fontSize: scaleType(26), lineHeight: scaleType(28) },
  labelRelaxed: { fontFamily: fonts.semibold, fontSize: scaleType(13), lineHeight: scaleType(19) },
} as const satisfies Record<string, TypeStyle>;

export const spacing = {
  xxs: scale(6),
  xs: scale(8),
  sm: scale(10),
  md: scale(16),
  lg: scale(18),
  xl: scale(20),
  gutter: scale(24),
  section: scale(36),
} as const;

export const radii = {
  checkbox: scale(5),
  codeBox: scale(12),
  field: scale(14),
  illustration: scale(16),
  card: scale(18),
  logo: scale(22),
  pill: scale(28),
  pillCompact: scale(27),
  button: scale(16), // Figma "Button/Primary" on Home
  cardLg: scale(24),
  shiftCard: scale(20),
  full: 999,
  row: scale(12),
  docRow: scale(16),
  notification: scale(16),
  cardMd: scale(16),
} as const;

export const sizes = {
  button: scale(56),
  buttonCompact: scale(54), // Account flow CTAs (Figma 54 high, 27 radius)
  field: scale(52), // Figma 46 → 52 so the field clears Android's 48dp touch minimum
  fieldLarge: scale(56),
  fieldAuth: scale(58), // Sign in / password reset fields
  checkbox: scale(18),
  icon: scale(22),
  iconMd: scale(24),
  iconLarge: scale(44),
  iconContainer: scale(60),
  codeBoxWidth: scale(49),
  methodCard: scale(96),
  employerCard: scale(104),
  touchTarget: 44, // accessibility minimum — never scaled down
  logo: { width: scale(220), height: scale(105) },
  onboardingIllustration: { width: scale(276), height: scale(250) },
  onboardingIllustrationArea: scale(280),
  setupIllustration: { width: scale(354), height: scale(190) },
  pagination: { width: scale(48), height: scale(8) },
  radioDot: scale(8),
  iconSm: scale(20),
  chevronSm: scale(16),
  iconWrap: scale(36),
  iconRow: scale(18),
  helpIconBox: scale(40),
  chatFab: { width: scale(82), height: scale(84) },
  chatFabIcon: { width: scale(40), height: scale(36) },
  composer: scale(50),
  textarea: scale(160),
  successCircle: scale(80),
  successCheck: scale(36),
  docRowHeight: scale(74),
  docRowMd: scale(66),
  docRowSm: scale(58),
  chevronMd: scale(20),
  avatar: scale(64),
  iconUser: scale(32),
  cardIcon: scale(36),
  tabPill: scale(48),
  activityCard: scale(76),
  fieldCard: scale(48),
  iconXlLg: scale(64),
  bankIconLg: scale(32),
  successBadge: scale(72),
  buttonForm: scale(54), // Transfer flow CTAs: 54 high, 18 radius
  headerAction: scale(40),
  helpButton: scale(36),
  navContent: scale(48), // Figma nav is 82 tall incl. the 34pt home-indicator inset
  quickAction: scale(90),
  progressTrack: scale(8),
  logoHome: { width: scale(100), height: scale(47.73) },
  optionRadio: scale(18),
  notifIcon: scale(44),
  calendarDay: scale(36),
  calendarDot: scale(4),
  bookingButton: scale(52),
  confirmedIcon: scale(80),
  emptyIcon: scale(40),
  unreadDot: scale(8),
  emptyBell: scale(84),
  iconXl: scale(32),
  optionCard: scale(104),
  amountField: scale(112),
  viewShiftButton: { width: scale(96), height: scale(34) },
  transferIllustration: { width: scale(240), height: scale(180) },
} as const;

export const borders = {
  thin: 1,
  regular: 1.5,
  thick: 2,
} as const;

export const shadows = {
  /** Shift hero card: 0 6 18 rgba(14,23,37,.08). */
  hero: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 9,
    elevation: 3,
  },
  /** Cards on the Home/summary frames: 0 8 12 rgba(14,23,38,.05) (RN radius = blur / 2). */
  card: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  /** Premium shift card: 0 8 24 rgba(14,23,38,.05). */
  cardWide: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  logo: {
    shadowColor: colors.shadowBrand,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

/**
 * Figma Y positions are measured from the top of the 402×874 frame, so screens subtract
 * these reference insets (scaled like the offsets) and add the device's real ones.
 */
export const designSafeArea = { top: scale(62), bottom: scale(34) } as const;

/** Motion timings (ms). Figma has no prototype motion, so these are product choices. */
export const motion = {
  /** ONB 00 logo slide-in from the left edge. */
  logoSlideIn: 900,
  /** Minimum time ONB 00 stays on screen, including the slide. */
  loadingMinDuration: 2500,
} as const;

/** Max system font-size multiplier for text inside fixed-height controls (buttons, tabs, headers). */
export const maxControlFontScale = 1.3;

/**
 * Caps for system font scaling (Dynamic Type / Android font size) so fixed-size chrome (headers,
 * tab labels, buttons) never breaks.
 * All three deliberately equal `maxControlFontScale`: one number rules every Text (keep the
 * names so call sites stay self-describing, change the value in one place if the cap moves).
 */
export const fontScaleCap = {
  chrome: maxControlFontScale,
  control: maxControlFontScale,
  body: maxControlFontScale,
} as const;

export const pressedOpacity = 0.85;
export const disabledOpacity = 0.4;

/**
 * Largest factor the OS "font size" setting may enlarge text by. Applied app-wide in the root
 * layout so layouts built on fixed Figma heights degrade gracefully instead of clipping.
 * Alias of `maxControlFontScale` (single source of truth for the 1.3 cap).
 */
export const maxFontScale = maxControlFontScale;
/** Cap for single-line chrome (tab labels, badges, nav titles) that has no room to grow. Alias of `fontScaleCap.chrome`. */
export const maxFontScaleChrome = fontScaleCap.chrome;

/** Debounce window (ms) that stops a double-tap from firing a handler twice. */
export const tapGuardMs = 600;

/** Symmetric hitSlop that lifts a visual of the given size to the 44pt minimum touch target. */
export function touchSlop(width: number, height: number = width) {
  return {
    top: Math.max(0, (sizes.touchTarget - height) / 2),
    bottom: Math.max(0, (sizes.touchTarget - height) / 2),
    left: Math.max(0, (sizes.touchTarget - width) / 2),
    right: Math.max(0, (sizes.touchTarget - width) / 2),
  } as const;
}
