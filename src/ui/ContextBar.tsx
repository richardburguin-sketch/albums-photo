/**
 * Where am I? (A-RM-02, recette RM-J2): on a small screen the page header folds away while
 * scrolling, so this thin bar takes its place and keeps saying which screen is shown.
 * Hidden while the header is visible (styles.css).
 */
export function ContextBar({ label }: { label: string }) {
  return (
    <p className="context-bar" data-testid="context-bar">
      {label}
    </p>
  );
}
