/** A speech bubble with a play button in it. The same drawing is in src/app/icon.svg. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`shrink-0 ${className}`}>
      <path
        d="M18 4h28a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H31L17 61V50A14 14 0 0 1 4 36V18A14 14 0 0 1 18 4Z"
        className="fill-line"
      />
      <path
        d="M26 17v20l17-10z"
        className="fill-sun stroke-sun"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
