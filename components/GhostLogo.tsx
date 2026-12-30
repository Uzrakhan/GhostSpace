export default function GhostLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="gs-mark-bg"
          x1="2"
          y1="2"
          x2="34"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="55%" stopColor="#11111c" />
          <stop offset="100%" stopColor="#09090d" />
        </linearGradient>
        <linearGradient
          id="gs-mark-prism"
          x1="10"
          y1="7"
          x2="26"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#c7d2fe" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient
          id="gs-mark-ring"
          x1="0"
          y1="0"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="rgba(199,210,254,0.55)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0.2)" />
        </linearGradient>
      </defs>

      {/* Container */}
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="10"
        fill="url(#gs-mark-bg)"
        stroke="url(#gs-mark-ring)"
        strokeWidth="1.2"
      />

      {/* Subtle architectural inner horizon */}
      <line
        x1="7"
        y1="27.5"
        x2="29"
        y2="27.5"
        stroke="rgba(129,140,248,0.28)"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Iconic geometric Ghost / Cloud-Void silhouette (zero letters, pure Swiss geometry) */}
      <path
        d="M18 7.5C12.75 7.5 9.5 11.15 9.5 16.4V25.5L13.1 22.9L15.6 25.1L18 22.9L20.4 25.1L22.9 22.9L26.5 25.5V16.4C26.5 11.15 23.25 7.5 18 7.5Z"
        fill="url(#gs-mark-prism)"
      />

      {/* Negative-space storage visor / drive slot cutout */}
      <rect x="13" y="14.2" width="10" height="2.6" rx="1.3" fill="#0b0b12" />
      {/* Subtle active optical node inside slot */}
      <circle cx="20.4" cy="15.5" r="0.9" fill="#818cf8" />
    </svg>
  );
}
