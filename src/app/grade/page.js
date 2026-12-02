import GradeContent from './GradeContent';

export const metadata = {
  title: 'Bitcoin Diploma Final Assessment',
  description: 'Final assessment for students of the Bitcoin Africa Story Bitcoin Diploma cohort.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/grade' },
  // A test page for enrolled students, not something to rank in search.
  robots: { index: false, follow: false },
};

export default function GradePage() {
  return <GradeContent />;
}
