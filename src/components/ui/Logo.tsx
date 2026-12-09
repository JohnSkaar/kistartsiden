export function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g stroke="#5EF0C8" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
        <path d="M6 22 L13 12 L20 18 L26 8" fill="none" />
        <path d="M13 12 L26 8" fill="none" opacity="0.4" />
      </g>
      <circle cx="6" cy="22" r="2.2" fill="#FFB25C" />
      <circle cx="13" cy="12" r="2.6" fill="#FFB25C" />
      <circle cx="20" cy="18" r="2" fill="#FFB25C" />
      <circle cx="26" cy="8" r="2.4" fill="#F3EFE6" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
      <LogoMark />
      <span className="display text-[1.25rem] leading-none text-paper sm:text-[1.45rem]">
        KI-<em>startsiden</em>
      </span>
    </span>
  );
}
