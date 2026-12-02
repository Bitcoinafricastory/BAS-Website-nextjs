// Bitcoin Diploma, part 2: ten written questions students answer at least
// FINAL_WAIT_HOURS after submitting the assessment (/grade/final). Answers can
// become testimonials, but only as each student allows (SURVEY_CONSENT).
//
// The wait and "one response per email" are enforced by firestore.rules
// (match /surveyResponses), not just by this page.

export const SURVEY_COLLECTION = 'surveyResponses';
export const FINAL_WAIT_HOURS = 5;
export const SURVEY_MAX_CHARS = 1500;

export const SURVEY_QUESTIONS = [
  'What made you join the Bitcoin Diploma?',
  'What did you think about Bitcoin before the course?',
  'What do you think about it now?',
  "What's the most important thing you learned?",
  'Which class or educator stood out for you, and why?',
  'How will you use what you learned in your life or work?',
  'Have you used bitcoin yet, for example set up a wallet or sent or received sats? Tell us about it.',
  'What would you tell a friend thinking of joining the next cohort?',
  'What should we improve for the next cohort?',
  'Where are you based, and what do you do?',
];

export const SURVEY_CONSENT = [
  { value: 'name', label: 'You may share my answers with my name' },
  { value: 'anonymous', label: 'You may share my answers without my name' },
  { value: 'private', label: "Please don't share my answers" },
];

// Remembered on the student's own device after they submit the assessment,
// so /grade/final can show when it opens. The database rule is what counts.
export const submittedKey = (email) => `bas-grade-submitted:${email}`;
// Set after part 2 is sent, so /grade can tick the step.
export const finalDoneKey = (email) => `bas-grade-final-done:${email}`;
