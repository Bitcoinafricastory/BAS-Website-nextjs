import FinalContent from './FinalContent';

export const metadata = {
  title: 'Bitcoin Diploma: Your Story',
  description: 'The last part of the Bitcoin Diploma for Bitcoin Africa Story students.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/grade/final' },
  // For enrolled students only, not something to rank in search.
  robots: { index: false, follow: false },
};

export default function FinalPage() {
  return <FinalContent />;
}
