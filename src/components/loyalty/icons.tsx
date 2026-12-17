type IconProps = { className?: string; size?: number };

/** A wrapped dürüm, drawn in the line style of the menu's ingredient icons. */
export function DurumIcon({ className, size = 40 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
    >
      <DurumPaths />
    </svg>
  );
}

/** The dürüm drawing on a 48×48 grid, for use inside another SVG. */
export function DurumPaths({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <g
        transform="rotate(-32 24 24)"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* rolled lavash with the filling showing at the open end */}
        <path d="M17 16.5h18.5a7.5 7.5 0 0 1 0 15H17" />
        <ellipse cx="35.5" cy="24" rx="3.6" ry="7.5" />
        <path d="M35.2 20.8c1.6.3 2 2.6.8 3.6-1 .8-2.4 0-2-1.3" />
        {/* grill marks */}
        <path d="M23 19.5l2.2 3M27.5 19.5l2.2 3M24.5 26l2.2 3" />
        {/* paper wrap with a torn edge */}
        <path d="M17 16.5H8.5a7.5 7.5 0 0 0 0 15H17" />
        <path d="M17 16.5l2 2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5" />
      </g>
    </g>
  );
}

export function StarIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M12 2.6l2.75 5.82 6.33.78-4.67 4.38 1.2 6.29L12 16.8l-5.61 3.07 1.2-6.29L2.92 9.2l6.33-.78z"
      />
    </svg>
  );
}

export function GiftIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <g
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
        <path d="M5 12.5v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 8.5v12" />
        <path d="M12 8.5C10.6 5 7 4.4 6.6 6.6 6.2 8.6 9.6 8.5 12 8.5zM12 8.5c1.4-3.5 5-4.1 5.4-1.9.4 2-3 1.9-5.4 1.9z" />
      </g>
    </svg>
  );
}

export function CheckIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AlertIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.4v.1" />
      </g>
    </svg>
  );
}
