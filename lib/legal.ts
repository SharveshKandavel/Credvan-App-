/** The legal documents listed under Document center → Policies & terms. */
export type LegalDoc = { slug: string; title: string };

export const TERMS_DOCS: readonly LegalDoc[] = [
  { slug: 'cash-out-terms', title: 'Cash out Terms of Service' },
  { slug: 'electronic-communication', title: 'Electronic Communication Agreement' },
  { slug: 'general-terms', title: 'General Terms of Service' },
];

export const PRIVACY_DOC: LegalDoc = { slug: 'privacy-policy', title: 'Privacy Policy' };

export function findLegalDoc(slug: string | undefined): LegalDoc | undefined {
  return [...TERMS_DOCS, PRIVACY_DOC].find((d) => d.slug === slug);
}
