export const FINISHED_CV_MESSAGE = "Leave with a finished CV, not just a score. We'll take you line by line, using only what you actually did.";
export const SHARPEN_MEMBERSHIP_MESSAGE = 'Practise interviews, prepare for your firms, and get a second pair of eyes with a member desk review.';
export function membershipMessage(treatment) {
  return treatment === 'sharpen' ? SHARPEN_MEMBERSHIP_MESSAGE : FINISHED_CV_MESSAGE;
}
