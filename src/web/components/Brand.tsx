interface BrandProps {
  tone?: "dark" | "light";
  size?: number;
  showWordmark?: boolean;
}

export function BrandMark({
  tone: _tone = "dark",
  size = 40,
}: {
  tone?: "dark" | "light";
  size?: number;
}) {
  const fill = "#722F37";
  const stroke = "#722F37";
  const dash = "none";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M3 24C3 12.402 12.402 3 24 3H41C43.209 3 45 4.791 45 7V41C45 43.209 43.209 45 41 45H7C4.791 45 3 43.209 3 41V24Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.5"
      />
      <path
        d="M7.5 24C7.5 14.887 14.887 7.5 24 7.5H40.5V40.5H7.5V24Z"
        stroke={dash}
        strokeWidth="1.5"
        strokeDasharray="2 3"
      />
      <path
        d="M32.5 16.5C30.4 14.3 27.4 13 24 13C17.4 13 12.5 17.8 12.5 24C12.5 30.2 17.4 35 24 35C27.5 35 30.6 33.5 32.7 31.2"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="24" r="4.5" fill="#FFFFFF" stroke="#722F37" strokeWidth="2" />
      <circle cx="28.3" cy="22.8" r="1.2" fill="#722F37" />
    </svg>
  );
}

export function Brand({ tone = "dark", size = 40, showWordmark = true }: BrandProps) {
  const color = "var(--ink)";
  return (
    <span className="inline-flex items-center gap-2.5 no-underline" style={{ color }}>
      <BrandMark tone={tone} size={size} />
      {showWordmark && (
        <span
          className="font-display"
          style={{
            fontSize: 15,
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          Azrik
        </span>
      )}
    </span>
  );
}
