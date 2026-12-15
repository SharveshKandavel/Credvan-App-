import { SIMULATE_FEEDBACK } from '@/lib/constants';

export const FEEDBACK_MAX_LENGTH = 500;

export class FeedbackFailure extends Error {}

/**
 * Sends feedback to the Credvan team. There is no feedback table or function yet, so release
 * builds report failure honestly; development builds pretend it was delivered.
 */
export async function submitFeedback(message: string): Promise<void> {
  const text = message.trim();
  if (text === '' || text.length > FEEDBACK_MAX_LENGTH) throw new FeedbackFailure('Enter a message up to 500 characters.');
  if (SIMULATE_FEEDBACK) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return;
  }
  throw new FeedbackFailure('We couldn’t send your feedback right now. Try again later or contact support.');
}
