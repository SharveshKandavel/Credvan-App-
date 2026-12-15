import type { ImageSource } from 'expo-image';

export type HelpTopic = { slug: string; title: string; icon: ImageSource };

/** Categories on the Help center (Figma 612:571). Article content isn't designed yet. */
export const HELP_TOPICS: readonly HelpTopic[] = [
  { slug: 'about', title: 'About Credvan', icon: require('@/assets/icons/settings/info.svg') },
  { slug: 'cash-outs', title: 'Cash outs', icon: require('@/assets/icons/settings/wallet-brand.svg') },
  { slug: 'earnings', title: 'Earnings & hours', icon: require('@/assets/icons/settings/clock-brand.svg') },
  { slug: 'account', title: 'Account & security', icon: require('@/assets/icons/settings/shield-brand.svg') },
];

export function findHelpTopic(slug: string | undefined): HelpTopic | undefined {
  return HELP_TOPICS.find((t) => t.slug === slug);
}
