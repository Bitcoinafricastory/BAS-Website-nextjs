// Answer key for the Bitcoin Diploma final assessment.
// Import this ONLY from dashboard pages, never from /grade, so the key is
// never sent to students' browsers.
//
// One entry per question in ASSESSMENT_QUESTIONS (src/lib/assessment.js):
// the index of the correct option in its original (unshuffled) order.
import { ASSESSMENT_QUESTIONS, ASSESSMENT_MODULES } from './assessment';

export const ASSESSMENT_KEY = [
  1, 1, 2, 1, 1, 1, 1, 1, // Module 1
  1, 1, 1, 1, 1, 1, 1, 1, // Module 2
  1, 1, 1, 1, 1, 2, 1,    // Module 3
  1, 1, 1, 1, 1, 1, 1,    // Module 4
];

/** answers: string of option indexes, e.g. "1121...". Returns totals per module. */
export function scoreAssessment(answers = '') {
  const perModule = Object.fromEntries(ASSESSMENT_MODULES.map((m) => [m.id, { got: 0, of: 0 }]));
  let total = 0;
  ASSESSMENT_QUESTIONS.forEach((item, i) => {
    perModule[item.m].of += 1;
    if (Number(answers[i]) === ASSESSMENT_KEY[i]) {
      perModule[item.m].got += 1;
      total += 1;
    }
  });
  return { total, of: ASSESSMENT_QUESTIONS.length, perModule };
}
