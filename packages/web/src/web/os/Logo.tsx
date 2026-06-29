/** Flat mango logo with a bite on the side. No gradients, no glow. */
export function MangoLogo({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="UthLmaan OS"
    >
      {/* leaf */}
      <path d="M40 12c6-5 13-5 13-5s0 7-5 11c-3 2.4-7 2.6-9.6 1.4C36 18 37 14 40 12z" fill="#3FB950" />
      {/* mango body with bite (notch on the right side) */}
      <path
        d="M30 14c10 0 22 8 22 23 0 13-10 22-22 22-12 0-22-9-22-21C8 24 18 14 30 14z
           M52 33c-5 1.5-8 5-8 9.5S47 50 52 51c2-3 3-6 3-9s-1-6-3-9z"
        fill="#F5A524"
        fillRule="evenodd"
      />
    </svg>
  );
}
