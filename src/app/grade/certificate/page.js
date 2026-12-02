import CertificateContent from './CertificateContent';

export const metadata = {
  title: 'Bitcoin Diploma Certificate',
  description: 'Download or check a Bitcoin Diploma graduation certificate from Bitcoin Africa Story.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/grade/certificate' },
  robots: { index: false, follow: false },
};

export default function CertificatePage() {
  return <CertificateContent />;
}
