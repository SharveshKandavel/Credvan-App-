import { radii, sizes } from '@/constants/theme';

/** Transfer-flow CTAs are 54pt tall with the 18pt card radius (the auth pill is 56 / 28). */
export const formButtonStyle = { minHeight: sizes.buttonForm, borderRadius: radii.card } as const;
