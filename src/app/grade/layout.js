// The graduation pages use the BAS New Look (src/app/new-look.css, loaded in
// the root layout). The site header and footer stay as they are.
export default function GradeLayout({ children }) {
  return <div className="nl pt-16">{children}</div>;
}
