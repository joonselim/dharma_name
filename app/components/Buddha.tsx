export function Buddha({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 260"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <g>
        {/* Ushnisha (topknot) */}
        <circle cx="100" cy="14" r="7" />
        <ellipse cx="100" cy="26" rx="11" ry="8" />

        {/* Hair curls across the top of the head */}
        <circle cx="100" cy="42" r="4" />
        <circle cx="86" cy="44" r="4" />
        <circle cx="114" cy="44" r="4" />
        <circle cx="73" cy="52" r="4" />
        <circle cx="127" cy="52" r="4" />
        <circle cx="63" cy="62" r="4" />
        <circle cx="137" cy="62" r="4" />
        <circle cx="56" cy="74" r="3.5" />
        <circle cx="144" cy="74" r="3.5" />

        {/* Head */}
        <ellipse cx="100" cy="98" rx="48" ry="54" />

        {/* Elongated earlobes */}
        <path d="M 54 100 Q 42 102 44 128 Q 46 142 58 140 Z" />
        <path d="M 146 100 Q 158 102 156 128 Q 154 142 142 140 Z" />

        {/* Neck */}
        <rect x="86" y="146" width="28" height="16" rx="3" />

        {/* Shoulders / robe */}
        <path d="M 30 260 Q 36 196 82 180 Q 100 176 118 180 Q 164 196 170 260 Z" />
      </g>

      {/* Face features — subtle, rendered in darker tone via opacity */}
      <g opacity="0.28">
        {/* Urna — dot between the brows */}
        <circle cx="100" cy="96" r="3" fill="#0a0907" />
        {/* Closed eyes — soft downward curves */}
        <path
          d="M 80 108 Q 87 112 94 108"
          stroke="#0a0907"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 106 108 Q 113 112 120 108"
          stroke="#0a0907"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Serene mouth */}
        <path
          d="M 92 128 Q 100 131 108 128"
          stroke="#0a0907"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
