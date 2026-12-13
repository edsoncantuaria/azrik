interface BrandProps {
  tone?: "dark" | "light";
  size?: number;
  showWordmark?: boolean;
}

export function BrandMark({
  tone = "dark",
  size = 40,
}: {
  tone?: "dark" | "light";
  size?: number;
}) {
  const bg = tone === "light" ? "#7D152B" : "#7D152B";
  const border = "#FFD659";
  const center = "#0B6166";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-tile-mark"
    >
      <path
        d="M4 16C4 9.373 9.373 4 16 4H48C54.627 4 60 9.373 60 16V48C60 54.627 54.627 60 48 60H10C6.686 60 4 57.314 4 54V16Z"
        fill={bg}
        stroke={border}
        strokeWidth="3.5"
      />
      <path
        d="M32 14 50 32 32 50 14 32Z"
        stroke={border}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="7.5" fill={center} stroke="#FFF6E3" strokeWidth="2.5" />
    </svg>
  );
}

export function Brand({ tone = "dark", size = 38, showWordmark = true }: BrandProps) {
  const color = tone === "light" ? "var(--papel)" : "var(--tinta)";
  return (
    <span className="inline-flex items-center gap-2.5 no-underline" style={{ color }}>
      <BrandMark tone={tone} size={size} />
      {showWordmark && (
        <span
          className="font-display"
          style={{
            fontSize: Math.max(18, Math.round(size * 0.62)),
            lineHeight: 1,
            fontWeight: 500,
            letterSpacing: "0.01em",
          }}
        >
          Azrik
        </span>
      )}
    </span>
  );
}
