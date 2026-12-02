// How Bitcoin Diploma points add up (Destiny, 2 Dec 2026). Shown to students
// on /grade and used by Dashboard > Certificates. The certificate is still the
// owner's decision; the total only helps.

export const PASS_MARK = 50;
export const GRADUATION = 'Monday 7 December';

export const POINTS = [
  { key: 'attendance', label: 'Attendance', points: 50, how: 'The live classes you attended' },
  { key: 'quiz', label: 'Final quiz', points: 30, how: '1 point for each correct answer' },
  { key: 'registration', label: 'Registration', points: 10, how: 'Registering for the cohort' },
  { key: 'story', label: 'Your story', points: 10, how: 'Answering all ten questions in part 2' },
];

export const TOTAL_POINTS = POINTS.reduce((t, p) => t + p.points, 0);

const MAX = Object.fromEntries(POINTS.map((p) => [p.key, p.points]));

/** Points per part and the total. attended/classesHeld are class counts. */
export function gradeStudent({ attended = 0, classesHeld = 0, quizCorrect = 0, quizOf = 30, registered = false, storyDone = false }) {
  const parts = {
    attendance: classesHeld > 0 ? Math.round((MAX.attendance * Math.min(attended, classesHeld)) / classesHeld) : 0,
    quiz: quizOf > 0 ? Math.round((MAX.quiz * quizCorrect) / quizOf) : 0,
    registration: registered ? MAX.registration : 0,
    story: storyDone ? MAX.story : 0,
  };
  const total = Object.values(parts).reduce((t, n) => t + n, 0);
  return { parts, total, passed: total >= PASS_MARK };
}
