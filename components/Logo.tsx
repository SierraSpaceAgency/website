/** The Sierra Space Agency mark: a diamond over two peaks. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 26"
      width="36"
      height="26"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18 .4 25.2 10 18 19.6 10.8 10Z" />
      <path d="M9 14.1 17.7 26H.3Z" />
      <path d="M27 14.1 35.7 26H18.3Z" />
    </svg>
  );
}
