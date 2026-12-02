import GradeContent from './GradeContent';

export const metadata = {
  title: 'Bitcoin Diploma Graduation',
  description: 'Graduation steps for Bitcoin Africa Story Bitcoin Diploma students: study, final quiz, your story and your certificate.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/grade' },
  // A test page for enrolled students, not something to rank in search.
  robots: { index: false, follow: false },
};

export default function GradePage() {
  return <GradeContent />;
}
