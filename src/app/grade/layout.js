import './grade.css';

// The graduation pages use the BAS New Look (light, with dark mode following
// the device). The site header and footer stay as they are.
export default function GradeLayout({ children }) {
  return <div className="nl pt-16">{children}</div>;
}
