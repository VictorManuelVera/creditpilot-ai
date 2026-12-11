// CreditPilot AI logo: dark blue chat bubble with a green arrow going up.
export function LogoIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="CreditPilot AI logo">
      {/* Chat bubble */}
      <path
        d="M32 4C16.5 4 4 14.9 4 28.4c0 7.4 3.8 14 9.7 18.5L11 59.5l13.4-7.3c2.4.5 5 .8 7.6.8 15.5 0 28-10.9 28-24.6S47.5 4 32 4z"
        fill="#0B2545"
      />
      {/* Rising arrow */}
      <path
        d="M17 38l10-10 7 6 12-13"
        fill="none"
        stroke="#2BC48A"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M38.5 18.5H48.5V28.5" fill="none" stroke="#2BC48A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoIcon className={`h-8 w-8 ${dark ? "rounded-lg bg-white p-0.5" : ""}`} />
      <span className={`heading-6 tracking-tight ${dark ? "text-white" : "text-navy"}`}>
        CreditPilot <span className="text-mint">AI</span>
      </span>
    </span>
  );
}
