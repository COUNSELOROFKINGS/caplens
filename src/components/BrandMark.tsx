interface BrandMarkProps {
  className?: string;
}

/** A lens with a copper iris — the CapLens mark. */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="9.25" stroke="currentColor" strokeWidth="3.22" />
      <circle cx="14" cy="14" r="3.4" fill="#D98B5F" />
      <path
        d="M20.8 20.8L28 28"
        stroke="currentColor"
        strokeWidth="3.64"
        strokeLinecap="round"
      />
    </svg>
  );
}
