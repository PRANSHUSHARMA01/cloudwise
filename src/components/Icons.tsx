type IconProps = { size?: number; className?: string };

function stroke(size: number) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: "false" as const,
  };
}

export function ArrowRight({ size = 16, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" />
    </svg>
  );
}

export function ArrowUpRight({ size = 16, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  );
}

export function ChevronRight({ size = 16, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M9 5.5 15.5 12 9 18.5" />
    </svg>
  );
}

export function Check({ size = 15, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  );
}

export function Spark({ size = 15, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M12 3l1.9 5.4L19 10l-5.1 1.6L12 17l-1.9-5.4L5 10l5.1-1.6L12 3Z" />
      <path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
    </svg>
  );
}

export function Menu({ size = 20, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function Close({ size = 20, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function Copy({ size = 15, className }: IconProps) {
  return (
    <svg {...stroke(size)} strokeWidth={1.5} className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

export function Cloud({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M7.2 18.5h10.1a4 4 0 0 0 .7-7.94 6 6 0 0 0-11.7-1.3A4.65 4.65 0 0 0 7.2 18.5Z" />
    </svg>
  );
}

export function Sliders({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h4M12 12h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
      <circle cx="10" cy="12" r="2" />
    </svg>
  );
}

export function LinkIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4L11.2 6.4" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0L5 12.6A4.5 4.5 0 0 0 11.4 19l1.4-1.4" />
    </svg>
  );
}

export function Shield({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.7 7 9 4.1-1.3 7-4.7 7-9V6l-7-2.5Z" />
      <path d="M9 12.2l2.2 2.2L15.5 10" />
    </svg>
  );
}

export function Server({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <rect x="4" y="4.5" width="16" height="6" rx="1.6" />
      <rect x="4" y="13.5" width="16" height="6" rx="1.6" />
      <path d="M7.5 7.5h.01M7.5 16.5h.01M11 7.5h5M11 16.5h5" />
    </svg>
  );
}

export function ChartIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M4 19.5h16M5.5 16V10M10 16V5.5M14.5 16v-4M19 16V8" />
    </svg>
  );
}

export function CodeIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M8.5 8 4 12l4.5 4M15.5 8 20 12l-4.5 4M13.5 5.5l-3 13" />
    </svg>
  );
}

export function Layers({ size = 18, className }: IconProps) {
  return (
    <svg {...stroke(size)} className={className}>
      <path d="M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z" />
      <path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
    </svg>
  );
}

/** CloudWise mark: a clean cloud silhouette with a measured under-line. Monochrome, inherits colour. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none">
      <path
        d="M8.6 23.4h14.9a5.3 5.3 0 0 0 1.1-10.48A8.2 8.2 0 0 0 8.9 11.6 6.1 6.1 0 0 0 8.6 23.4Z"
        fill="currentColor"
      />
      <path d="M11 26.6h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}
