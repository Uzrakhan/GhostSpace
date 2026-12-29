export default function GhostLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="gs-logo-bg"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#09090d" />
        </linearGradient>
        <linearGradient
          id="gs-logo-stroke"
          x1="4"
          y1="4"
          x2="28"
          y2="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#c7d2fe" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      {/* Outer rounded container */}
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill="url(#gs-logo-bg)"
        stroke="rgba(165,180,252,0.35)"
        strokeWidth="1.2"
      />
      {/* Hollow ghost / storage ring with clean open sector */}
      <path
        d="M22.5 16C22.5 19.59 19.59 22.5 16 22.5C12.41 22.5 9.5 19.59 9.5 16C9.5 12.41 12.41 9.5 16 9.5C17.95 9.5 19.7 10.36 20.9 11.72"
        stroke="url(#gs-logo-stroke)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Storage sector bar */}
      <path
        d="M16 16H22.5"
        stroke="#e0e7ff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Core indicator */}
      <circle cx="16" cy="16" r="1.8" fill="#818cf8" />
    </svg>
  );
}
