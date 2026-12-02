// Bitcoin Diploma graduation certificates.
//
// The owner approves students in Dashboard > Certificates and presses Issue.
// Issuing gives each approved student the next number (BAS-000075, ...) and
// writes two public, look-up-only records (see firestore.rules):
//   certificateLookup/<cohort>__<email>  so a student can find theirs by email
//   certificates/<number>                so anyone can check a number is real
// The PDF itself is made in the student's browser from the Canva template in
// public/certificates, so nothing is stored per student but the name and date.

export const CERT_APPROVALS = 'certificateApprovals'; // owner only: who may get one, and the printed name
export const CERT_SETTINGS = 'certificateSettings'; // owner only: next number per cohort
export const CERT_LOOKUP = 'certificateLookup';
export const CERTIFICATES = 'certificates';

export const PROGRAMME = 'Bitcoin Diploma';
export const DEFAULT_NEXT_NUMBER = 75;

export const formatNumber = (n) => `BAS-${String(n).padStart(6, '0')}`;
export const formatIssued = (date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Where things go on the template (A4 landscape, 1190.55 x 841.89 points,
// measured from the bottom-left corner).
const PAGE_CENTRE = 595;
const NAME = { centre: PAGE_CENTRE, baseline: 488, size: 36, minSize: 18, maxWidth: 520 };
// The template has a sample number printed; it is covered with white first.
const NUMBER = { centre: PAGE_CENTRE, baseline: 249, size: 25.33, cover: { x: 500, y: 238, width: 190, height: 36 } };
const DATE = { centre: 910, baseline: 123, size: 15, maxWidth: 260 };
const INK = [0.06, 0.07, 0.09];

/** The finished certificate as PDF bytes. Runs in the browser (or Node for tests). */
export async function makeCertificatePdf({ name, number, issued }, load = (path) => fetch(path).then((r) => {
  if (!r.ok) throw new Error(`Could not load ${path}`);
  return r.arrayBuffer();
})) {
  const [{ PDFDocument, rgb }, fontkit, templateBytes, fontBytes] = await Promise.all([
    import('pdf-lib'),
    import('@pdf-lib/fontkit').then((m) => m.default || m),
    load('/certificates/bitcoin-diploma-template.pdf'),
    load('/certificates/AbrilFatface-Regular.ttf'),
  ]);
  const pdf = await PDFDocument.load(templateBytes);
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const page = pdf.getPages()[0];
  const ink = rgb(...INK);

  const centred = (text, { centre, baseline, size, maxWidth, minSize = size }) => {
    let s = size;
    while (maxWidth && s > minSize && font.widthOfTextAtSize(text, s) > maxWidth) s -= 0.5;
    const width = font.widthOfTextAtSize(text, s);
    page.drawText(text, { x: centre - width / 2, y: baseline, size: s, font, color: ink });
  };

  centred(name, NAME);
  page.drawRectangle({ ...NUMBER.cover, color: rgb(1, 1, 1) });
  centred(number, NUMBER);
  centred(issued, DATE);

  pdf.setTitle(`${PROGRAMME} certificate ${number}`);
  pdf.setAuthor('Bitcoin Africa Story');
  pdf.setSubject(`Awarded to ${name}`);
  return pdf.save();
}

/** Saves the certificate as a PDF download. Browser only. */
export async function downloadCertificate(cert) {
  const bytes = await makeCertificatePdf(cert);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cert.number} ${cert.name}.pdf`.replace(/[\\/:*?"<>|]+/g, '');
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
